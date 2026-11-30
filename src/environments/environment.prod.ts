export const environment = {
  production: true,

  // Relative paths are proxied by nginx (see default.conf)
  API_URL: 'api',
  API_VERSION: 'v1',
  APP_VERSION: 'v.0.1.0',
  SSO_URL: 'http://localhost:5002',

  KEYCLOAK: {
    authority: 'http://10.10.53.53:8080',
    realm: 'eiu',
    clientId: 'eduhub-spa'
  }
};
