import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, finalize } from 'rxjs';
import { SpinnerConst } from '@/core/constants/spinner.const';
@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  private _spinner = inject(NgxSpinnerService);

  /** Số HTTP đang chờ — chỉ hide spinner khi về 0 (tránh tắt sớm khi nhiều request song song). */
  private _pendingRequests = 0;

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    this._pendingRequests++;
    if (this._pendingRequests === 1) {
      this._spinner.show(SpinnerConst.HTTP);
    }
    return next.handle(request).pipe(
      finalize(() => {
        this._pendingRequests = Math.max(0, this._pendingRequests - 1);
        if (this._pendingRequests === 0) {
          this._spinner.hide(SpinnerConst.HTTP);
        }
      })
    );
  }
}
