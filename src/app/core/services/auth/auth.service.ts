import { KeycloakService } from 'keycloak-angular';
import { StorageConst } from '@/core/constants/storage.const';
import { OperationResult } from '@/core/models/general/operation-result';
import { KeycloakTokenModel, UserToken } from '@/core/models/user/user-token';
import { decodeJwtResponse } from '@/core/utils/helper';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';

import { firstValueFrom, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AlertService } from '../shared/alert/alert.service';
import { TokenService } from '../token/token.service';
import { CommonsConst } from '@/core/constants/commons.const';

const API_AUTH = environment.API_AUTH;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _httpClient = inject(HttpClient);
  private _jwtHelper = new JwtHelperService();

  private readonly _tokenService = inject(TokenService);
  private readonly _keycloakService = inject(KeycloakService);

  private readonly _alert = inject(AlertService);

  /**
   * Lần kiểm tra đang chạy dở. Sau khi Keycloak redirect về, router điều hướng nhiều lần liên tiếp
   * và AuthGuard gọi isLoggedIn() mỗi lần trước khi kịp có cache user_info, nên các lần gọi
   * đồng thời dùng chung promise này để chỉ gọi Auth API một lần.
   */
  private _pendingCheck: Promise<boolean> | null = null;

  constructor() {}

  isLoggedIn(): Promise<boolean> {
    // Đang có lần kiểm tra chạy dở -> dùng lại (O(1)); xong thì xóa để lần sau kiểm tra lại từ đầu
    this._pendingCheck ??= this._checkLoggedIn().finally(() => {
      this._pendingCheck = null;
    });
    return this._pendingCheck;
  }

  private async _checkLoggedIn(): Promise<boolean> {
    const isAuthenticated = await this._keycloakService.isLoggedIn();
    if (!isAuthenticated) return false;

    let keycloakToken: string;
    try {
      // updateToken(30) đã tự động check nếu token còn hạn < 30s mới refresh.
      await this._keycloakService.updateToken(30);
      keycloakToken = await this._keycloakService.getToken();
    } catch {
      return false; // Phiên đăng nhập thật sự hết hạn
    }
    // Kiểm tra token từ localStorage trước đó đã có hay chưa?
    const localProfileData = localStorage.getItem(StorageConst.USER_INFO);

    if (localProfileData && !this._jwtHelper.isTokenExpired(localProfileData)) {
      const userInfo = decodeJwtResponse<UserToken>(localProfileData);

      if (userInfo) {
        this._tokenService.userToken = userInfo;
        return true;
      }
    }

    // Nếu token keycloak hợp lệ nhưng user_info không có hoặc đã hết hạn => validate từ server
    const kcTokenModel = decodeJwtResponse<KeycloakTokenModel>(keycloakToken);

    if (!kcTokenModel) {
      return false;
    }

    try {
      const result = await firstValueFrom(
        this._validateUserAccessByProject(
          kcTokenModel.user_id,
          CommonsConst.PROJECT_CODE
        )
      );

      if (result?.success && result.data?.token) {
        this._decodeUserProfile(result.data.token);
        return true;
      } else {
        this._alert.error('ACCESS_DENIED.TITLE', result?.message);
        return false;
      }
    } catch (error: any) {
      if (error?.status === 0 || error?.status >= 500) {
        this._alert.error(
          'AUTH.CONNECTION_ERROR_TITLE',
          'AUTH.CONNECTION_ERROR_MSG'
        );
        return false;
      }

      return false;
    }
  }

  private _validateUserAccessByProject(
    userId: string,
    projectCode: string
  ): Observable<OperationResult> {
    const url = `${API_AUTH}/Auth/ValidateUserAccessByProject`;
    return this._httpClient.post<OperationResult>(url, {
      userId,
      projectCode
    });
  }

  private _decodeUserProfile(profilePayload: string): void {
    const decoded = decodeJwtResponse<UserToken>(profilePayload);
    if (!decoded) {
      return;
    }

    this._tokenService.token = profilePayload;
    this._tokenService.userToken = decoded;
    // API đã có thể trả avatar trong token, ưu tiên lưu lại để dùng thống nhất.
    const tokenAvatar = decoded?.avatar || decoded?.picture || '';

    if (tokenAvatar) {
      localStorage.setItem(StorageConst.USER_PICTURE, tokenAvatar);
    }

    this._tokenService.userToken.picture =
      tokenAvatar || localStorage.getItem(StorageConst.USER_PICTURE) || '';
    localStorage.setItem(StorageConst.USER_INFO, profilePayload);
  }
}
