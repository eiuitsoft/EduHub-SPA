import { KeycloakService } from 'keycloak-angular';

/**
 * Kiểm tra một chuỗi có phải là JWT hợp lệ về mặt cấu trúc hay không.
 *
 * JWT luôn có đúng 3 phần ngăn cách bởi dấu chấm: Header.Payload.Signature
 * Ví dụ: eyJhbGci....eyJzdWIi....SflKxwRJ...
 *
 * Hàm này phục vụ 2 mục đích:
 *
 * 1. PHÁT HIỆN MÔI TRƯỜNG: Nếu localStorage có 'app_access_token' dạng JWT
 *    → Angular đang chạy trong Mobile WebView (Flutter đã inject token trước đó).
 *    Nếu không có hoặc không phải JWT → đang chạy trên Web Browser thông thường.
 *
 * 2. LỌC OPAQUE REFRESH TOKEN: Keycloak Token Exchange trả về Refresh Token dạng
 *    Opaque (chuỗi ngẫu nhiên, không phải JWT). Nếu truyền thẳng vào keycloak-angular,
 *    thư viện sẽ cố giải mã bằng atob() và crash ngay lập tức. Hàm này giúp phát hiện
 *    và loại bỏ Opaque Token trước khi truyền vào Keycloak.
 */
const isJwt = (token?: string | null): token is string =>
  !!token && token.split('.').length === 3;

/**
 * Trả về cấu hình khởi tạo Keycloak tự động khớp theo môi trường (Mobile App WebView hoặc Web Browser thường).
 */
export function getKeycloakInitOptions(): any {
  const appToken = localStorage.getItem('app_access_token');
  let appRefreshToken = localStorage.getItem('app_refresh_token') || undefined;

  // Nếu phát hiện chạy trên Mobile WebView (có Token được tiêm sẵn dạng JWT)
  if (appToken && isJwt(appToken)) {
    if (appRefreshToken && !isJwt(appRefreshToken)) {
      appRefreshToken = undefined;
    }
    return {
      token: appToken,
      refreshToken: appRefreshToken,
      checkLoginIframe: false // Tắt iframe check vì WebView không hỗ trợ cookie chéo origin
    };
  }

  // Cấu hình mặc định cho Web Browser thông thường
  return {
    onLoad: 'check-sso',
    silentCheckSsoRedirectUri:
      window.location.origin + '/assets/silent-check-sso.html',
    checkLoginIframe: false
  };
}

/**
 * Thiết lập hàm cầu nối Javascript (Bridge) để nhận token làm mới từ Mobile App.
 * Hàm này tự động kiểm tra, nếu không phải WebView Mobile sẽ không làm gì cả.
 */
export function setupMobileTokenBridge(keycloak: KeycloakService): void {
  const appToken = localStorage.getItem('app_access_token');
  if (!appToken || !isJwt(appToken)) {
    return; // Chạy trên Web Browser thường -> Bỏ qua
  }

  (window as any).updateMobileToken = (newToken: string) => {
    try {
      const instance = keycloak.getKeycloakInstance();
      if (instance) {
        // 1. Cập nhật token trong bộ nhớ của Keycloak JS
        instance.token = newToken;

        // 2. Giải mã payload JWT để cập nhật thông tin parse user
        const base64Url = newToken?.split('.')[1];
        const base64 = base64Url?.replace(/-/g, '+')?.replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          window
            .atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        instance.tokenParsed = JSON.parse(jsonPayload ?? '{}');

        // 3. Cập nhật lại vào localStorage để đồng bộ trạng thái
        localStorage.setItem('app_access_token', newToken);
      }
    } catch (_) {
      // Bỏ qua lỗi parse token
    }
  };
}
