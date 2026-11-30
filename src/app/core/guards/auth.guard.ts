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
import { TokenService } from '../services/token/token.service';
import { hasUsableAccess } from '../utils/user-role.util';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private readonly _keycloakService = inject(KeycloakService);
  private readonly _authService = inject(AuthService);
  private readonly _tokenService = inject(TokenService);
  private readonly _router = inject(Router);

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree> {
    const isAuthenticated = await this._authService.isLoggedIn();

    // 1. Đã đăng nhập: cần có ít nhất một role ứng dụng hoặc permission
    if (isAuthenticated) {
      return hasUsableAccess(this._tokenService.userToken)
        ? true
        : this._router.createUrlTree(['/access-denied']);
    }

    // 2. Chưa đăng nhập -> Build callback URI cho Hash Location và gọi Keycloak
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
