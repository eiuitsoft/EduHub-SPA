import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { KeycloakService } from 'keycloak-angular';

let _globalKeycloakService: KeycloakService | null = null;

/**
 * Đăng ký instance KeycloakService toàn cục để createSecureStore tự động sử dụng
 * khi gọi mà không cần truyền instance KeycloakService vào từng hàm.
 */
export function setGlobalKeycloakService(
  service: KeycloakService | null
): void {
  _globalKeycloakService = service;
}

/**
 * Lấy token Keycloak mới nhất tại thời điểm gọi (Dynamic / Fresh Token).
 * Hỗ trợ cả Web Browser (Keycloak JS) và Mobile App WebView (Token Bridge).
 */
export function getFreshKeycloakToken(
  keycloakService?: KeycloakService | null
): string {
  const service = keycloakService || _globalKeycloakService;
  return service?.getKeycloakInstance?.()?.token || '';
}

/**
 * Tạo DevExtreme AspNet CustomStore bảo mật, tự động đính kèm Bearer token mới nhất vào headers.
 * Giữ nguyên các handler `onBeforeSend` tùy biến của người dùng nếu có.
 */
export function createSecureStore(
  options: Options,
  keycloakService?: KeycloakService | null
) {
  const originalOnBeforeSend = options.onBeforeSend;

  return createStore({
    ...options,
    onBeforeSend: (operation, ajaxSettings) => {
      const token = getFreshKeycloakToken(keycloakService);
      if (token) {
        ajaxSettings.headers = ajaxSettings.headers || {};
        ajaxSettings.headers['Authorization'] = `Bearer ${token}`;
      }

      if (originalOnBeforeSend) {
        return originalOnBeforeSend(operation, ajaxSettings);
      }
    }
  });
}
