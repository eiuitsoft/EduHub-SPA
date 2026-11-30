import { Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';

const APP_NAME = 'EduHub';

@Injectable({
  providedIn: 'root'
})
export class PageTitleService {
  constructor(
    private readonly _title: Title,
    private readonly _translate: TranslateService
  ) {}

  /**
   * Set title từ i18n key (dành cho TitleStrategy tự động gọi)
   */
  setTitleByKey(titleKey: string): void {
    this._translate.get(titleKey).subscribe((translated: string) => {
      this._title.setTitle(`${APP_NAME} - ${translated}`);
    });
  }

  /**
   * Override title động với thông tin bổ sung (mã phiếu, tên document...)
   * Ví dụ: setDynamicTitle('PAGE_TITLE.REQUEST_DETAIL', '#DP-2025-0042')
   * Kết quả: "EduHub - Chi tiết yêu cầu #DP-2025-0042"
   */
  setDynamicTitle(titleKey: string, suffix: string): void {
    this._translate.get(titleKey).subscribe((translated: string) => {
      this._title.setTitle(`${APP_NAME} - ${translated} ${suffix}`);
    });
  }

  /**
   * Set title trực tiếp bằng chuỗi (không qua i18n)
   */
  setTitle(titleString: string): void {
    this._title.setTitle(`${APP_NAME} - ${titleString}`);
  }
}
