import { TemplateRef, ViewContainerRef } from '@angular/core';
import { RoleConst } from '../constants/role.const';
import { TokenService } from '../services/token/token.service';
import { IsSuperAdminDirective } from './is-super-admin.directive';

describe('Directive: IsSuperAdmin', () => {
  const setup = (roles: string[]) => {
    const tpl = {} as TemplateRef<any>;
    const vcr = jasmine.createSpyObj<ViewContainerRef>('ViewContainerRef', [
      'createEmbeddedView',
      'clear'
    ]);
    const tokenService = { userToken: { roles } } as unknown as TokenService;
    return { tpl, vcr, directive: new IsSuperAdminDirective(tpl, vcr, tokenService) };
  };

  it('SuperAdmin thì hiển thị nội dung', () => {
    const { tpl, vcr, directive } = setup([RoleConst.SUPER_ADMIN]);

    directive.ngOnInit();

    expect(vcr.createEmbeddedView).toHaveBeenCalledWith(tpl);
  });

  it('không phải SuperAdmin thì ẩn nội dung', () => {
    const { vcr, directive } = setup([]);

    directive.ngOnInit();

    expect(vcr.createEmbeddedView).not.toHaveBeenCalled();
    expect(vcr.clear).toHaveBeenCalled();
  });
});
