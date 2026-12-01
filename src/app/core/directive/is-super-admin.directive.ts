import {
  Directive,
  OnInit,
  TemplateRef,
  ViewContainerRef
} from '@angular/core';
import { RoleConst } from '../constants/role.const';
import { TokenService } from '../services/token/token.service';

@Directive({
  selector: '[appIsSuperAdmin]'
})
export class IsSuperAdminDirective implements OnInit {
  constructor(
    private tpl: TemplateRef<any>,
    private vcr: ViewContainerRef,
    private tokenService: TokenService
  ) {}

  ngOnInit() {
    // Nếu là super admin thì hiển thị, không thì ẩn
    if (this.tokenService.userToken?.roles.includes(RoleConst.SUPER_ADMIN)) {
      this.vcr.createEmbeddedView(this.tpl);
    } else {
      this.vcr.clear();
    }
  }
}
