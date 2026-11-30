import { Injectable, inject } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot
} from '@angular/router';
import { TokenService } from '../services/token/token.service';
import { AlertService } from '../services/shared/alert/alert.service';
import { hasAnyRole } from '../utils/user-role.util';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  private readonly _tokenService = inject(TokenService);
  private readonly _notifyService = inject(AlertService);

  constructor() {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    // Get user info from token
    const userInfo = this._tokenService?.userToken;
    const allowedRoles = route?.data?.role as string[] | undefined;

    if (allowedRoles?.length && hasAnyRole(userInfo, allowedRoles)) {
      return true;
    } else {
      this._notifyService.warning(
        'ACCESS_DENIED.TITLE',
        'ACCESS_DENIED.MESSAGE'
      );
      return false;
    }
  }
}
