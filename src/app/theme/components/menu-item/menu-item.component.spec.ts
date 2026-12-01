import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { UserToken } from '@/core/models/user/user-token';
import { TokenService } from '@/core/services/token/token.service';
import { MenuItemComponent } from './menu-item.component';

describe('MenuItemComponent.showMenu', () => {
  let tokenService: { userToken?: UserToken };

  beforeEach(() => {
    tokenService = {};
    TestBed.configureTestingModule({
      declarations: [MenuItemComponent],
      imports: [RouterTestingModule, NoopAnimationsModule],
      providers: [{ provide: TokenService, useValue: tokenService }],
      schemas: [NO_ERRORS_SCHEMA]
    });
  });

  function create(user: Partial<UserToken>, menuItem: any) {
    tokenService.userToken = {
      userId: 'u1',
      fullName: '',
      email: '',
      picture: '',
      roles: [],
      permissions: [],
      ...user
    } as UserToken;
    const fixture: ComponentFixture<MenuItemComponent> =
      TestBed.createComponent(MenuItemComponent);
    fixture.componentInstance.menuItem = menuItem;
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('role-only item without permission behaves as before (role match shows)', () => {
    const cmp = create(
      { roles: ['Teacher'] },
      { path: ['/x'], role: ['Teacher'] }
    );
    expect(cmp.showMenu()).toBeTrue();
  });

  it('role-only item hides when the role does not match, even with permissions', () => {
    const cmp = create(
      { roles: ['Student'], permissions: ['ocs.*'] },
      { path: ['/x'], role: ['Teacher'] }
    );
    expect(cmp.showMenu()).toBeFalse();
  });

  it('item with empty role and no permission is visible to everyone', () => {
    const cmp = create({}, { path: ['/dashboard'], role: [] });
    expect(cmp.showMenu()).toBeTrue();
  });

  it('item with permission hides without it and shows with it', () => {
    const item = { path: ['/ocs/devices'], role: [], permission: 'ocs.devices.read' };
    expect(create({}, item).showMenu()).toBeFalse();
    expect(
      create({ permissions: ['ocs.devices.read'] }, item).showMenu()
    ).toBeTrue();
  });

  it('child item is evaluated on its own permission', () => {
    const child = { path: ['/ocs/commands'], role: [], permission: 'ocs.commands.read' };
    const parent = { role: [], permission: 'ocs.devices.read', children: [child] };
    const cmp = create({ permissions: ['ocs.devices.read'] }, parent);
    expect(cmp.showMenu()).toBeTrue();
    expect(cmp.showMenu(child)).toBeFalse();
  });
});
