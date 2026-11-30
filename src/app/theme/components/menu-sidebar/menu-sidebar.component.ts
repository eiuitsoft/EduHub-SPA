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

const BASE_CLASSES = 'main-sidebar elevation-4';

export enum MenuTitleKey {
  DASHBOARD = 'MENU.DASHBOARD'
}

export interface IMenuItem {
  menuKey?: string;
  name: string;
  iconClasses: string;
  path?: string[] | any[];
  role: string[];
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

  private readonly _destroy$ = new Subject<void>();
  private readonly _translateService = inject(TranslateService);

  ngOnInit(): void {
    this._buildMenu();

    // Xây lại menu khi người dùng đổi ngôn ngữ để nhãn menu được dịch lại
    this._translateService.onLangChange
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => this._buildMenu());
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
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
          }
        ];
      });
  }
}
