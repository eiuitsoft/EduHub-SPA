import { StorageConst } from '@/core/constants/storage.const';
import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { KeycloakService } from 'keycloak-angular';
import { of, throwError } from 'rxjs';
import { AlertService } from '../shared/alert/alert.service';
import { TokenService } from '../token/token.service';
import { AuthService } from './auth.service';

/** Dựng JWT không chữ ký từ payload (chỉ cần decode phía client). */
function makeJwt(payload: object): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  return `${encode({ alg: 'none' })}.${encode(payload)}.sig`;
}

describe('AuthService', () => {
  const futureExp = Math.floor(Date.now() / 1000) + 3600;
  const pastExp = Math.floor(Date.now() / 1000) - 3600;

  let service: AuthService;
  let http: jasmine.SpyObj<HttpClient>;
  let keycloak: jasmine.SpyObj<KeycloakService>;
  let alert: jasmine.SpyObj<AlertService>;
  let tokenService: TokenService;

  beforeEach(() => {
    localStorage.clear();
    http = jasmine.createSpyObj<HttpClient>('HttpClient', ['post']);
    keycloak = jasmine.createSpyObj<KeycloakService>('KeycloakService', [
      'isLoggedIn',
      'updateToken',
      'getToken'
    ]);
    alert = jasmine.createSpyObj<AlertService>('AlertService', ['error']);

    keycloak.isLoggedIn.and.resolveTo(true);
    keycloak.updateToken.and.resolveTo(true);
    keycloak.getToken.and.resolveTo(makeJwt({ user_id: 'kc-user-1' }));

    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: KeycloakService, useValue: keycloak },
        { provide: AlertService, useValue: alert }
      ]
    });
    service = TestBed.inject(AuthService);
    tokenService = TestBed.inject(TokenService);
  });

  afterEach(() => localStorage.clear());

  it('shares one Auth API call between concurrent checks', async () => {
    const appToken = makeJwt({ userId: 'u1', roles: ['Admin'], exp: futureExp });
    http.post.and.returnValue(of({ success: true, data: { token: appToken } }));

    const results = await Promise.all([
      service.isLoggedIn(),
      service.isLoggedIn(),
      service.isLoggedIn()
    ]);

    expect(results).toEqual([true, true, true]);
    expect(http.post).toHaveBeenCalledTimes(1);
  });

  it('starts a new check once the previous one has finished', async () => {
    http.post.and.returnValue(of({ success: false, message: 'denied' }));

    await service.isLoggedIn();
    await service.isLoggedIn();

    expect(http.post).toHaveBeenCalledTimes(2);
  });

  it('returns false when Keycloak is not logged in', async () => {
    keycloak.isLoggedIn.and.resolveTo(false);

    expect(await service.isLoggedIn()).toBeFalse();
    expect(http.post).not.toHaveBeenCalled();
  });

  it('returns false when the Keycloak token cannot be refreshed', async () => {
    keycloak.updateToken.and.rejectWith(new Error('expired'));

    expect(await service.isLoggedIn()).toBeFalse();
    expect(http.post).not.toHaveBeenCalled();
  });

  it('validates by project, stores the app token and user info', async () => {
    const appToken = makeJwt({
      userId: 'u1',
      fullName: 'Jane',
      roles: ['Admin'],
      avatar: 'avatars/jane.png',
      exp: futureExp
    });
    http.post.and.returnValue(of({ success: true, data: { token: appToken } }));

    expect(await service.isLoggedIn()).toBeTrue();

    const [url, body] = http.post.calls.mostRecent().args;
    expect(url).toContain('/Auth/ValidateUserAccessByProject');
    expect(body).toEqual({ userId: 'kc-user-1', projectCode: 'EDUHUB' });
    expect(tokenService.token).toBe(appToken);
    expect(tokenService.userToken?.roles).toEqual(['Admin']);
    expect(tokenService.userToken?.picture).toBe('avatars/jane.png');
    expect(localStorage.getItem(StorageConst.USER_INFO)).toBe(appToken);
    expect(localStorage.getItem(StorageConst.USER_PICTURE)).toBe(
      'avatars/jane.png'
    );
  });

  it('shows ACCESS_DENIED and returns false when access is denied', async () => {
    http.post.and.returnValue(of({ success: false, message: 'no access' }));

    expect(await service.isLoggedIn()).toBeFalse();
    expect(alert.error).toHaveBeenCalledWith('ACCESS_DENIED.TITLE', 'no access');
    expect(tokenService.userToken).toBeUndefined();
  });

  it('shows the connection error on status 0 and 5xx', async () => {
    for (const status of [0, 503]) {
      alert.error.calls.reset();
      http.post.and.returnValue(throwError(() => ({ status })));

      expect(await service.isLoggedIn()).toBeFalse();
      expect(alert.error).toHaveBeenCalledWith(
        'AUTH.CONNECTION_ERROR_TITLE',
        'AUTH.CONNECTION_ERROR_MSG'
      );
    }
  });

  it('returns false without an alert on other HTTP errors', async () => {
    http.post.and.returnValue(throwError(() => ({ status: 403 })));

    expect(await service.isLoggedIn()).toBeFalse();
    expect(alert.error).not.toHaveBeenCalled();
  });

  it('reuses the cached unexpired USER_INFO without calling the API', async () => {
    const cached = makeJwt({ userId: 'u1', roles: ['Staff'], exp: futureExp });
    localStorage.setItem(StorageConst.USER_INFO, cached);

    expect(await service.isLoggedIn()).toBeTrue();
    expect(http.post).not.toHaveBeenCalled();
    expect(tokenService.userToken?.roles).toEqual(['Staff']);
  });

  it('ignores an expired USER_INFO and validates again', async () => {
    localStorage.setItem(
      StorageConst.USER_INFO,
      makeJwt({ userId: 'old', exp: pastExp })
    );
    const fresh = makeJwt({ userId: 'u1', roles: [], exp: futureExp });
    http.post.and.returnValue(of({ success: true, data: { token: fresh } }));

    expect(await service.isLoggedIn()).toBeTrue();
    expect(http.post).toHaveBeenCalledTimes(1);
  });
});
