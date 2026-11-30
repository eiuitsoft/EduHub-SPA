import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-language',
  templateUrl: './language.component.html',
  styleUrls: ['./language.component.scss']
})
export class LanguageComponent {
  currentLang: string = localStorage.getItem('lang') || 'vi';
  iconLangEn: string = 'flag-icon-vn';
  iconLangVi: string = 'flag-icon-us';

  constructor(private translate: TranslateService) {
    this.translate.setDefaultLang(this.currentLang);
    this.translate.use(this.currentLang);
  }

  /** Called when user toggles the checkbox */
  onToggleLanguage(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const newLang: 'vi' | 'en' = checked ? 'en' : 'vi';

    if (this.currentLang === newLang) return;

    event?.preventDefault();
    this.currentLang = newLang;
    this.translate.use(this.currentLang);
    localStorage.setItem('lang', this.currentLang);
  }

  switchLanguage() {
    this.currentLang = this.currentLang === 'en' ? 'vi' : 'en';
    this.translate.use(this.currentLang);
    localStorage.setItem('lang', this.currentLang);
  }
}
