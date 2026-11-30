import { Injectable, inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate
} from '@angular/router';
import { AlertService } from '@/core/services/shared/alert/alert.service';
import { TokenService } from '@/core/services/token/token.service';
import { hasPermission } from '@/core/utils/user-role.util';

/**
 * Chặn route theo mã quyền trong `route.data.permissions`.
 * Chỉ cần MỘT trong các quyền khai báo là đủ. Admin/SuperAdmin được qua (xử lý trong hasPermission, giống backend).
 * Route không khai báo quyền nào thì bị từ chối (fail-closed).
 */
@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {
  private readonly _tokenService = inject(TokenService);
  private readonly _alertService = inject(AlertService);

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const permissions = (route?.data?.permissions as string[] | undefined) ?? [];
    const userToken = this._tokenService?.userToken;

    const isAllowed = permissions.some((code) =>
      hasPermission(userToken, code)
    );
    if (isAllowed) {
      return true;
    }

    // Cùng thông báo với RoleGuard khi bị từ chối
    this._alertService.warning('ACCESS_DENIED.TITLE', 'ACCESS_DENIED.MESSAGE');
    return false;
  }
}
