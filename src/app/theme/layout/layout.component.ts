import {
  Component,
  HostBinding,
  OnDestroy,
  OnInit,
  Renderer2
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AppState } from '../store/state';
import { ToggleSidebarMenu } from '../store/ui/actions';
import { UiState } from '../store/ui/state';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit, OnDestroy {
  @HostBinding('class') class = 'wrapper';
  public ui: Observable<UiState>;

  private readonly _destroy$ = new Subject<void>();

  constructor(private _renderer: Renderer2, private _store: Store<AppState>) {}

  ngOnInit() {
    const root = document.querySelector('app-root');
    this.ui = this._store.select('ui');
    this._renderer.removeClass(root, 'login-page');
    this._renderer.removeClass(root, 'register-page');
    this._renderer.addClass(root, 'layout-fixed');

    // Đồng bộ trạng thái UI (sidebar, dark mode) từ store sang class của app-root
    this.ui
      .pipe(takeUntil(this._destroy$))
      .subscribe(
        ({ menuSidebarCollapsed, controlSidebarCollapsed, darkMode }) => {
          this._toggleClass(root, 'sidebar-collapse', menuSidebarCollapsed);
          this._toggleClass(root, 'sidebar-open', !menuSidebarCollapsed);
          this._toggleClass(
            root,
            'control-sidebar-slide-open',
            !controlSidebarCollapsed
          );
          this._toggleClass(root, 'dark-mode', darkMode);
        }
      );
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  onToggleMenuSidebar() {
    this._store.dispatch(new ToggleSidebarMenu());
  }

  private _toggleClass(el: Element | null, className: string, on: boolean) {
    if (on) {
      this._renderer.addClass(el, className);
    } else {
      this._renderer.removeClass(el, className);
    }
  }
}
