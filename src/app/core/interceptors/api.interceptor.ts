import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
  HttpStatusCode
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AlertService } from '../services/shared/alert/alert.service';
import { clearSessionLocalStorage } from '../utils/helper';

interface ErrorConfig {
  title: string;
  defaultMessage: string;
}

@Injectable()
export class ApiInterceptor implements HttpInterceptor {
  private readonly _alert = inject(AlertService);
  protected readonly _keycloakService = inject(KeycloakService);

  private isLoggingOut = false;

  // Ánh xạ lỗi HTTP bằng Dictionary Map thay cho switch-case cồng kềnh
  private readonly _errorConfigs: Record<number, ErrorConfig> = {
    0: {
      title: 'Connection Error',
      defaultMessage:
        'Hệ thống đang gặp sự cố kết nối. Vui lòng kiểm tra lại mạng của bạn. | The system is experiencing connection issues. Please check your network.'
    },
    [HttpStatusCode.BadRequest]: {
      title: 'Bad Request',
      defaultMessage:
        'Dữ liệu gửi lên không hợp lệ. Vui lòng kiểm tra lại. | The submitted data is invalid. Please check and try again.'
    },
    [HttpStatusCode.Forbidden]: {
      title: 'Access Denied',
      defaultMessage:
        'Bạn không có quyền thực hiện hành động này. | You do not have permission to perform this action.'
    },
    [HttpStatusCode.NotFound]: {
      title: 'Not Found',
      defaultMessage:
        'Không tìm thấy dữ liệu yêu cầu hoặc dữ liệu không tồn tại. | The requested data was not found or does not exist.'
    },
    [HttpStatusCode.Conflict]: {
      title: 'Conflict',
      defaultMessage:
        'Dữ liệu đã tồn tại hoặc xảy ra xung đột dữ liệu. | Data already exists or a conflict occurred.'
    }
  };

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === HttpStatusCode.Unauthorized) {
          this.handleUnauthorizedError();
        } else {
          this.handleOtherErrors(error);
        }

        return throwError(() => error);
      })
    );
  }

  private handleUnauthorizedError(): void {
    const isExpired = this._keycloakService.isTokenExpired();

    if (isExpired) {
      if (this.isLoggingOut) return;
      this.isLoggingOut = true;

      this._alert.error(
        'Session Expired',
        'Phiên làm việc của bạn đã hết hạn. Vui lòng đăng nhập lại để tiếp tục. | Your session has expired. Please sign in again to continue.'
      );
      clearSessionLocalStorage();
      this._keycloakService.logout();
    } else {
      this._alert.error(
        'Access Denied',
        'Bạn không có quyền truy cập vào chức năng này. Vui lòng liên hệ quản trị viên. | You do not have permission to access this feature. Please contact the administrator.'
      );
    }
  }

  private handleOtherErrors(error: HttpErrorResponse): void {
    const traceId =
      error.headers?.get('X-Correlation-ID') ||
      (typeof error?.error === 'object' && error?.error !== null
        ? error?.error?.traceId || error?.error?.TraceId
        : null);

    if (traceId) {
      console.error(
        `🔴 [Trace ID]: ${traceId} | Path: ${
          error.url || 'Unknown'
        } | Status: ${error.status}`
      );
    }

    const extractedMessage = this.extractErrorMessage(error);

    // Mặc định cho System Error / Server Error (>= 500)
    let title = error?.status >= 500 ? 'Server Error' : 'System Error';
    const statusCode = error?.status;
    let defaultMessage =
      statusCode >= 500
        ? 'Máy chủ đang gặp sự cố. Chúng tôi đang nỗ lực khắc phục. | The server is currently experiencing issues. We are working to resolve this.'
        : 'Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau. | An unexpected error occurred. Please try again later.';

    // Kiểm tra cấu hình có sẵn trong Dictionary Map
    if (this._errorConfigs[statusCode]) {
      title = this._errorConfigs[statusCode]?.title;
      defaultMessage = this._errorConfigs[statusCode]?.defaultMessage;
    }

    const messageToShow = extractedMessage || defaultMessage;
    this._alert.error(title, messageToShow);
  }

  private extractErrorMessage(error: HttpErrorResponse): string | null {
    if (!error.error || error.error instanceof Blob) {
      return null;
    }

    if (typeof error.error === 'string') {
      const raw = error.error.trim();
      if (!raw) return null;

      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'object' && parsed !== null) {
          return this.parseObjectError(parsed);
        }
      } catch {
        return raw;
      }
      return raw;
    }

    if (typeof error.error === 'object') {
      return this.parseObjectError(error.error);
    }

    return null;
  }

  private parseObjectError(obj: any): string | null {
    // 1. Chuẩn OperationResult (.NET)
    const msg = obj.message || obj.Message;
    if (typeof msg === 'string' && msg.trim() !== '') {
      return msg.trim();
    }

    // 2. Chuẩn ASP.NET Model Validation errors
    if (obj.errors && typeof obj.errors === 'object') {
      const errorMessages = Object.values(obj.errors)
        .flat()
        .filter(
          (msg): msg is string => typeof msg === 'string' && msg.trim() !== ''
        );

      if (errorMessages.length > 0) {
        return errorMessages.join('\n');
      }
    }

    // 3. Chuẩn ProblemDetails (RFC 7807)
    const detail = obj.detail || obj.title;
    if (typeof detail === 'string' && detail.trim() !== '') {
      return detail.trim();
    }

    return null;
  }
}
