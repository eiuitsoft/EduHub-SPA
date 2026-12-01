import { Injectable, inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree
} from '@angular/router';
import { KeycloakService } from 'keycloak-angular';
import { AuthService } from '../services/auth/auth.service';
import { clearSessionLocalStorage } from '../utils/helper';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private readonly _keycloakService = inject(KeycloakService);
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree> {
    const isAuthenticated = await this._authService.isLoggedIn();

    // 1. Guard Clause: Đã đăng nhập hợp lệ -> Cho qua
    if (isAuthenticated) {
      return true;
    }

    const isKeycloakLoggedIn = await this._keycloakService.isLoggedIn();

    // 2. Có phiên Keycloak nhưng Backend/AuthService từ chối -> Báo lỗi quyền
    if (isKeycloakLoggedIn) {
      clearSessionLocalStorage();

      // Trả về UrlTree để Angular hủy luồng route hiện tại và điều hướng SPA, không reload trang
      return this._router.createUrlTree(['/access-denied']);
    }

    const location = window?.location;
    const basePath = location?.pathname.endsWith('/')
      ? location?.pathname
      : `${location?.pathname}/`;

    const targetUrl = state.url.replace(/^\//, '');
    const redirectUri = `${location?.origin}${basePath}#/${targetUrl}`;

    await this._keycloakService.login({ redirectUri });

    return false;
  }
}
