import { Injectable, inject } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { KeycloakClaims } from '@/core/models/user/user-token';
import { buildUserFromClaims } from '@/core/utils/user-role.util';
import { TokenService } from '../token/token.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly _tokenService = inject(TokenService);
  private readonly _keycloakService = inject(KeycloakService);

  /**
   * Kiểm tra phiên Keycloak và dựng user từ claims của access token.
   * Không gọi backend: quyền được backend tự kiểm tra từ chính token này.
   */
  async isLoggedIn(): Promise<boolean> {
    const isAuthenticated = await this._keycloakService.isLoggedIn();
    if (!isAuthenticated) return false;

    try {
      // updateToken(30) chỉ refresh khi token còn hạn dưới 30 giây.
      await this._keycloakService.updateToken(30);
    } catch {
      return false; // Phiên đăng nhập thật sự hết hạn
    }

    const claims = this._keycloakService.getKeycloakInstance().tokenParsed as
      | KeycloakClaims
      | undefined;
    const user = buildUserFromClaims(claims);
    if (!user) return false;

    this._tokenService.token =
      this._keycloakService.getKeycloakInstance().token ?? null;
    this._tokenService.userToken = user;
    return true;
  }
}
