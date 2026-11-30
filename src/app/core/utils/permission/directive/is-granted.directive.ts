import { TokenService } from '@/core/services/token/token.service';
import { hasPermission } from '@/core/utils/user-role.util';
import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  inject
} from '@angular/core';

@Directive({
  selector: '[appIsGranted]'
})
export class IsGrantedDirective {
  private readonly _tokenService = inject(TokenService);
  private readonly _templateRef = inject(TemplateRef<unknown>);
  private readonly _viewContainer = inject(ViewContainerRef);

  @Input() set appIsGranted(permission: string) {
    this._viewContainer.clear();

    // Quyền lấy từ user dựng từ claims Keycloak (Admin = toàn quyền, hỗ trợ wildcard)
    if (hasPermission(this._tokenService.userToken, permission)) {
      this._viewContainer.createEmbeddedView(this._templateRef);
    }
  }
}
