import { UserToken } from '@/core/models/user/user-token';
import { TokenService } from '@/core/services/token/token.service';
import { clearSessionLocalStorage } from '@/core/utils/helper';
import { Component, OnInit, inject } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss']
})
export class UserComponent implements OnInit {
  private readonly _tokenService = inject(TokenService);
  private readonly _keycloakService = inject(KeycloakService);

  protected userInfo: UserToken | undefined;

  constructor() {}

  ngOnInit(): void {
    this._initializeUserInfo();
  }

  async logout(): Promise<void> {
    try {
      // Xóa dữ liệu local
      clearSessionLocalStorage();
      // Gọi logout Keycloak và redirect về trang chủ (hoặc trang login)
      await this._keycloakService.logout(window.location.origin);
    } catch (error) {}
  }

  private _initializeUserInfo(): void {
    this.userInfo = this._tokenService.getUserTokenWithAvatar();
  }
}
