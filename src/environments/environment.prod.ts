export const environment = {
  production: true,

  // Relative paths are proxied by nginx (see default.conf)
  API_URL: 'api',
  // API xác thực người dùng theo dự án, qua nginx proxy /api-auth (cần khai báo trong default.conf)
  API_AUTH: 'api-auth',
  API_VERSION: 'v1',
  APP_VERSION: 'v.0.1.0',
  SSO_URL: 'http://localhost:5002',
  // EIU-App trung tâm qua nginx proxy /api-eiu-app (cần khai báo trong default.conf)
  API_EIU_APP: 'api-eiu-app',

  KEYCLOAK: {
    authority: 'http://10.10.53.53:8080',
    realm: 'eiu',
    clientId: 'eduhub-spa'
  }
};
