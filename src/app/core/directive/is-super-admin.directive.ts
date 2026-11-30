import {
  Directive,
  OnInit,
  TemplateRef,
  ViewContainerRef
} from '@angular/core';
import { TokenService } from '../services/token/token.service';
import { isSuperAdminUser } from '../utils/user-role.util';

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
    // Nếu là super admin (theo role trong token Keycloak) thì hiển thị, không thì ẩn
    if (isSuperAdminUser(this.tokenService.userToken)) {
      this.vcr.createEmbeddedView(this.tpl);
    } else {
      this.vcr.clear();
    }
  }
}
