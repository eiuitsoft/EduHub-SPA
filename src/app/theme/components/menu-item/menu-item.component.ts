import { Component, HostBinding, Input, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { openCloseAnimation, rotateAnimation } from './menu-item.animations';
import { TokenService } from '@/core/services/token/token.service';
import { UserToken } from '@/core/models/user/user-token';
import { hasAnyRole, hasPermission } from '@/core/utils/user-role.util';

@Component({
  selector: 'app-menu-item',
  templateUrl: './menu-item.component.html',
  styleUrls: ['./menu-item.component.scss'],
  animations: [openCloseAnimation, rotateAnimation]
})
export class MenuItemComponent implements OnInit {
  @Input() menuItem: any = null;
  public isExpandable: boolean = false;
  @HostBinding('class.nav-item') isNavItem: boolean = true;
  @HostBinding('class.menu-open') isMenuExtended: boolean = false;
  public isMainActive: boolean = false;
  public isOneOfChildrenActive: boolean = false;
  private userInfo: UserToken | null = null;

  private readonly _tokenService = inject(TokenService);

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.userInfo = this._tokenService?.userToken ?? null;

    if (
      this.menuItem &&
      this.menuItem?.children &&
      this.menuItem?.children?.length > 0
    ) {
      this.isExpandable = true;
    }
    this.calculateIsActive(this.router.url);
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.calculateIsActive(event.url);
      });
  }

  public handleMainMenuAction() {
    if (this.isExpandable) {
      this.toggleMenu();
      return;
    }
    this.router.navigate(this.menuItem.path);
  }

  public toggleMenu() {
    this.isMenuExtended = !this.isMenuExtended;
  }

  public calculateIsActive(url: string) {
    this.isMainActive = false;
    this.isOneOfChildrenActive = false;
    if (this.isExpandable) {
      this.menuItem?.children?.forEach((item: any) => {
        if (item?.path[0] === url) {
          this.isOneOfChildrenActive = true;
          this.isMenuExtended = true;
        }
      });
    } else if (this.menuItem.path[0] === url) {
      this.isMainActive = true;
    }
    if (!this.isMainActive && !this.isOneOfChildrenActive) {
      this.isMenuExtended = false;
    }
  }

  public showMenu(menuChildren: any = null): boolean {
    const menuTarget = menuChildren == null ? this.menuItem : menuChildren;

    if (!hasAnyRole(this.userInfo, menuTarget?.role)) {
      return false;
    }

    // Mục có `permission` cần thêm quyền; mục không khai báo giữ nguyên hành vi cũ (chỉ xét role)
    return (
      !menuTarget?.permission ||
      hasPermission(this.userInfo, menuTarget.permission)
    );
  }
}
