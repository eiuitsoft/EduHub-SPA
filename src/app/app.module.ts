import { registerLocaleData } from '@angular/common';
import {
  HTTP_INTERCEPTORS,
  HttpClient,
  HttpClientModule
} from '@angular/common/http';
import localeVi from '@angular/common/locales/vi';
import { APP_INITIALIZER, LOCALE_ID, NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule, TitleStrategy } from '@angular/router';
import { PageTitleStrategy } from './core/strategies/page-title.strategy';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { defineCustomElements } from '@profabric/web-components/loader';
import {
  EIU_APP_API_BASE_URL,
  EIU_APP_LAUNCHER_MENU_LOADER
} from 'eiu-app-kit';
import { environment } from 'environments/environment';
import { ProjectService } from './core/services/eiu-app/project/project.service';
import { KeycloakAngularModule, KeycloakService } from 'keycloak-angular';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ToastrModule } from 'ngx-toastr';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CommonPageModule } from './views/common-pages/common-page.module';
import { ApiInterceptor } from './core/interceptors/api.interceptor';
import { LoadingInterceptor } from './core/interceptors/loading.interceptor';
import {
  HttpLoaderFactory,
  ShareModule
} from './core/services/shared/share.module';
import { ThemeModule } from './theme/theme.module';
import {
  getKeycloakInitOptions,
  setupMobileTokenBridge
} from './core/utils/mobile-auth.helper';
import { setGlobalKeycloakService } from './core/utils/devextreme-store.util';

defineCustomElements();
// Register Vietnamese locale
registerLocaleData(localeVi);

const AUTH_KEYCLOAK_URL = environment.KEYCLOAK.authority;
const REALM = environment.KEYCLOAK.realm;
const CLIENT_ID = environment.KEYCLOAK.clientId;

@NgModule({
  declarations: [AppComponent],
  imports: [
    RouterModule,
    BrowserModule,
    HttpClientModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    KeycloakAngularModule,
    NgxSpinnerModule.forRoot({ type: 'ball-scale-multiple' }),
    ToastrModule.forRoot({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true
    }),
    TranslateModule.forRoot({
      defaultLanguage: 'vi',
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }),
    AppRoutingModule,
    ThemeModule,
    ShareModule,
    CommonPageModule
  ],
  providers: [
    // eiu-app-kit: địa chỉ EIU-App và nguồn danh sách phần mềm cho app launcher trên header
    { provide: EIU_APP_API_BASE_URL, useValue: environment.API_EIU_APP },
    {
      provide: EIU_APP_LAUNCHER_MENU_LOADER,
      useFactory: (project: ProjectService) => ({
        loadItems: () => project.getAllProject()
      }),
      deps: [ProjectService]
    },
    KeycloakService,
    {
      provide: APP_INITIALIZER,
      useFactory: initializeKeycloak,
      multi: true,
      deps: [KeycloakService]
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: LoadingInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ApiInterceptor,
      multi: true
    },
    { provide: LOCALE_ID, useValue: 'vi-VN' }, // Set locale to Vietnamese
    { provide: TitleStrategy, useClass: PageTitleStrategy }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

export function initializeKeycloak(keycloak: KeycloakService) {
  return () => {
    setGlobalKeycloakService(keycloak);
    return keycloak
      .init({
        config: {
          realm: REALM,
          url: AUTH_KEYCLOAK_URL,
          clientId: CLIENT_ID
        },
        initOptions: getKeycloakInitOptions(), // Tự nhận diện: Mobile WebView hoặc Web Browser
        bearerExcludedUrls: [
          // '/assets', // Các file tĩnh
          // environment.API_URL + '/v1/SomePublicData' // URL cụ thể không cần token
        ],
        enableBearerInterceptor: true, // Tự động thêm token vào header Authorization của các request HTTP
        bearerPrefix: 'Bearer'
      })
      .then((authenticated) => {
        setupMobileTokenBridge(keycloak); // Kích hoạt cầu nối token nếu chạy trên Mobile
      })
      .catch((err) => {});
  };
}
