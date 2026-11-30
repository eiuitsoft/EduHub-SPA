import { Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

const APP_NAME = 'EduHub';

/**
 * Custom TitleStrategy tự động set document title dựa trên route data.
 *
 * Cách hoạt động:
 * - Khi navigate, Angular Router gọi updateTitle()
 * - Strategy đọc `data.titleKey` từ route config (deepest child)
 * - Dịch key qua TranslateService → set document title
 * - Nếu không có titleKey → giữ title mặc định
 * - Khi user đổi ngôn ngữ → tự động cập nhật title
 */
@Injectable()
export class PageTitleStrategy extends TitleStrategy {
  private _currentTitleKey: string | null = null;

  constructor(
    private readonly _title: Title,
    private readonly _translate: TranslateService
  ) {
    super();
    // Khi user đổi ngôn ngữ → cập nhật lại title hiện tại
    this._translate.onLangChange.subscribe(() => {
      if (this._currentTitleKey) {
        this._applyTitle(this._currentTitleKey);
      }
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const titleKey = this._getTitleKeyFromRoute(snapshot);

    if (titleKey) {
      this._currentTitleKey = titleKey;
      this._applyTitle(titleKey);
    }
    // Nếu không có titleKey, giữ nguyên title hiện tại (cho phép component override)
  }

  private _applyTitle(titleKey: string): void {
    this._translate.get(titleKey).subscribe((translated: string) => {
      this._title.setTitle(`${APP_NAME} - ${translated}`);
    });
  }

  /**
   * Tìm titleKey từ route snapshot deepest child (ưu tiên child route cụ thể nhất)
   */
  private _getTitleKeyFromRoute(snapshot: RouterStateSnapshot): string | null {
    let route = snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route.data?.['titleKey'] ?? null;
  }
}
