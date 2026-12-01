// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,

  // EduHub-API (dev, https)
  API_URL: 'https://localhost:7193/api',
  API_AUTH: 'http://10.10.53.53:1031',
  API_VERSION: 'v1',
  APP_VERSION: 'develop',
  SSO_URL: 'http://localhost:5002',
  // EIU-App trung tâm: cung cấp logo phần mềm dùng chung (giống FormFlow)
  API_EIU_APP: 'http://10.10.53.53:1025',

  KEYCLOAK: {
    authority: 'http://10.10.53.53:8080',
    realm: 'eiu',
    clientId: 'eduhub-spa'
  }
};
