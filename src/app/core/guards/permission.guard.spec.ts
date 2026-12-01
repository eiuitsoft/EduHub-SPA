import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { UserToken } from '@/core/models/user/user-token';
import { AlertService } from '@/core/services/shared/alert/alert.service';
import { TokenService } from '@/core/services/token/token.service';
import { PermissionGuard } from './permission.guard';

describe('PermissionGuard', () => {
  let guard: PermissionGuard;
  let alertService: jasmine.SpyObj<AlertService>;
  let tokenService: { userToken?: UserToken };

  beforeEach(() => {
    alertService = jasmine.createSpyObj<AlertService>('AlertService', [
      'warning'
    ]);
    tokenService = {};

    TestBed.configureTestingModule({
      providers: [
        { provide: AlertService, useValue: alertService },
        { provide: TokenService, useValue: tokenService }
      ]
    });
    guard = TestBed.inject(PermissionGuard);
  });

  it('allows when the user has the required permission', () => {
    setUser({ permissions: ['ocs.devices.read'] });

    expect(guard.canActivate(routeWith(['ocs.devices.read']))).toBeTrue();
    expect(alertService.warning).not.toHaveBeenCalled();
  });

  it('allows when the user has ANY of the listed permissions', () => {
    setUser({ permissions: ['ocs.commands.read'] });

    expect(
      guard.canActivate(routeWith(['ocs.devices.read', 'ocs.commands.read']))
    ).toBeTrue();
  });

  it('allows a wildcard grant such as ocs.*', () => {
    setUser({ permissions: ['ocs.*'] });

    expect(guard.canActivate(routeWith(['ocs.software.read']))).toBeTrue();
  });

  it('denies and warns when the user lacks every listed permission', () => {
    setUser({ permissions: ['ocs.commands.read'] });

    expect(guard.canActivate(routeWith(['ocs.devices.read']))).toBeFalse();
    expect(alertService.warning).toHaveBeenCalledWith(
      'ACCESS_DENIED.TITLE',
      'ACCESS_DENIED.MESSAGE'
    );
  });

  it('denies a user with no permissions at all', () => {
    setUser({ permissions: [] });

    expect(guard.canActivate(routeWith(['ocs.devices.read']))).toBeFalse();
  });

  it('lets Admin bypass the permission check', () => {
    setUser({ roles: ['Admin'], permissions: [] });

    expect(guard.canActivate(routeWith(['ocs.commands.read']))).toBeTrue();
  });

  it('lets SuperAdmin bypass the permission check', () => {
    setUser({ roles: ['SuperAdmin'], permissions: [] });

    expect(guard.canActivate(routeWith(['ocs.software.read']))).toBeTrue();
  });

  it('denies when the route declares no permissions (fail-closed)', () => {
    setUser({ roles: ['Admin'], permissions: [] });

    expect(guard.canActivate(routeWith(undefined))).toBeFalse();
  });

  /** Gán user giả vào TokenService mà guard đọc. */
  function setUser(partial: Partial<UserToken>): void {
    tokenService.userToken = {
      userId: 'user-1',
      fullName: '',
      email: '',
      picture: '',
      roles: [],
      permissions: [],
      ...partial
    } as UserToken;
  }

  /** Route snapshot tối thiểu chỉ có data.permissions. */
  function routeWith(permissions: string[] | undefined): ActivatedRouteSnapshot {
    const data = permissions ? { permissions } : {};
    return { data } as unknown as ActivatedRouteSnapshot;
  }
});
