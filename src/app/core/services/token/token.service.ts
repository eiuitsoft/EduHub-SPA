import { StorageConst } from '@/core/constants/storage.const';
import { UserToken } from '@/core/models/user/user-token';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  public userToken?: UserToken;
  public token: string | null = null;
  private readonly ssoUrl = environment.SSO_URL?.replace(/\/$/, '') ?? '';

  constructor() {}

  /**
   * Lấy ID người dùng hiện tại
   */
  getUserId(): string | null {
    return this.currentUserId;
  }

  /**
   * ID của người dùng hiện tại (đã xử lý null-safety)
   */
  get currentUserId(): string | null {
    return this.userToken?.userId ?? null;
  }

  /**
   * Tên đầy đủ của người dùng hiện tại
   */
  get currentUserFullName(): string | null {
    return this.userToken?.fullName ?? null;
  }

  /**
   * Email của người dùng hiện tại
   */
  get currentUserEmail(): string | null {
    return this.userToken?.email ?? null;
  }

  /**
   * Helper kiểm tra xem một ID có phải là người dùng hiện tại hay không
   * (Đã xử lý an toàn null, trim và không phân biệt hoa thường)
   */
  isCurrentUser(targetUserId: string | null | undefined): boolean {
    const currentId = this.currentUserId;
    if (!targetUserId || !currentId) return false;
    return currentId.trim().toLowerCase() === targetUserId.trim().toLowerCase();
  }

  getUserTokenWithAvatar(): UserToken | undefined {
    const tokenUser = this.userToken;
    if (!tokenUser) return tokenUser;

    const userInfo = { ...tokenUser };

    const rawPath =
      tokenUser?.picture ||
      localStorage.getItem(StorageConst.USER_PICTURE) ||
      '';

    userInfo.picture = this._buildFullAvatarUrl(rawPath);

    return userInfo;
  }

  private _buildFullAvatarUrl(path: string): string {
    if (!path) return '';
    // Nếu đường dẫn avatar đã là một URL hợp lệ từ Google/Facebook/Keycloak -> Trả về luôn
    if (/^https?:\/\//i.test(path)) return path;

    const normalizedPath = path.replace(/^\//, '');
    return `${this.ssoUrl}/api/${normalizedPath}`;
  }
}
