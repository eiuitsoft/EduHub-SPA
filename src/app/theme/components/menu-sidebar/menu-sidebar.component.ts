import {
  Component,
  HostBinding,
  inject,
  OnDestroy,
  OnInit
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { OcsPermissionConst } from '@/core/constants/ocs-permission.const';
import { SoftwareLogoService } from '@/core/services/eiu-app/software-logo/software-logo.service';
import { environment } from 'environments/environment';

const BASE_CLASSES = 'main-sidebar elevation-4';
/** Logo tĩnh dự phòng khi EIU-App không trả được logo. */
const FALLBACK_LOGO = 'assets/img/logo/Logo-White.png';

export enum MenuTitleKey {
  DASHBOARD = 'MENU.DASHBOARD',
  OCS = 'MENU.OCS',
  OCS_DEVICES = 'MENU.OCS_DEVICES',
  OCS_COMMANDS = 'MENU.OCS_COMMANDS'
}

export interface IMenuItem {
  menuKey?: string;
  name: string;
  iconClasses: string;
  path?: string[] | any[];
  role: string[];
  /** Mã quyền bổ sung; không khai báo thì chỉ xét role như trước. */
  permission?: string;
  children?: IMenuItem[];
}

@Component({
  selector: 'app-menu-sidebar',
  templateUrl: './menu-sidebar.component.html',
  styleUrls: ['./menu-sidebar.component.scss']
})
export class MenuSidebarComponent implements OnInit, OnDestroy {
  @HostBinding('class') classes: string = BASE_CLASSES;

  public menu: IMenuItem[] = [];
  public urlImageLogo: string = FALLBACK_LOGO;

  private readonly _destroy$ = new Subject<void>();
  private readonly _translateService = inject(TranslateService);
  private readonly _softwareLogoService = inject(SoftwareLogoService);

  ngOnInit(): void {
    this._buildMenu();
    this._getSoftwareLogoByStatusActive();

    // Xây lại menu khi người dùng đổi ngôn ngữ để nhãn menu được dịch lại
    this._translateService.onLangChange
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => this._buildMenu());
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  /** Lấy logo đang kích hoạt từ EIU-App để đồng bộ với các phần mềm EIU khác. */
  private _getSoftwareLogoByStatusActive(): void {
    this._softwareLogoService
      .getByStatusActive()
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (res?.imageUrl) {
            // API trả đường dẫn tương đối không có "/" đầu (FileUpload/Logo/...), phải tự chèn dấu "/"
            const path = res.imageUrl.replace(/^\/+/, '');
            this.urlImageLogo = `${environment.API_EIU_APP}/${path}`;
          }
        },
        // Lỗi mạng/API thì giữ logo tĩnh, không chặn sidebar
        error: () => (this.urlImageLogo = FALLBACK_LOGO)
      });
  }

  /** Dựng cấu trúc menu tĩnh; role rỗng nghĩa là mọi người dùng đều thấy. */
  private _buildMenu(): void {
    this._translateService
      .get(Object.values(MenuTitleKey))
      .pipe(take(1))
      .subscribe((translations: { [key: string]: string }) => {
        this.menu = [
          {
            menuKey: MenuTitleKey.DASHBOARD,
            name: translations[MenuTitleKey.DASHBOARD],
            iconClasses: 'fas fa-tachometer-alt',
            path: ['/dashboard'],
            role: []
          },
          // Nhóm OCS: hiện khi có ocs.devices.read; mục lịch sử lệnh cần thêm ocs.commands.read
          {
            menuKey: MenuTitleKey.OCS,
            name: translations[MenuTitleKey.OCS],
            iconClasses: 'fas fa-network-wired',
            role: [],
            permission: OcsPermissionConst.DEVICES_READ,
            children: [
              {
                menuKey: MenuTitleKey.OCS_DEVICES,
                name: translations[MenuTitleKey.OCS_DEVICES],
                iconClasses: 'fas fa-desktop',
                path: ['/ocs/devices'],
                role: [],
                permission: OcsPermissionConst.DEVICES_READ
              },
              {
                menuKey: MenuTitleKey.OCS_COMMANDS,
                name: translations[MenuTitleKey.OCS_COMMANDS],
                iconClasses: 'fas fa-history',
                path: ['/ocs/commands'],
                role: [],
                permission: OcsPermissionConst.COMMANDS_READ
              }
            ]
          }
        ];
      });
  }
}
