import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxSpinnerModule } from 'ngx-spinner';
import { LaddaModule } from 'angular2-ladda';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { BackButtonDirective } from '@/core/directive/back-button.directive';
import { BackToListDirective } from '@/core/directive/back-to-list.directive';
import { GridListEnhancementsDirective } from '@/core/directive/grid-list-enhancements.directive';
import { IsSuperAdminDirective } from '@/core/directive/is-super-admin.directive';
import { AvatarInitialsPipe } from '@/core/pipe/avatar-initials/avatar-initials.pipe';
import { DateFormatPipe } from '@/core/pipe/format-date/date-format.pipe';
import { FirstCharUpperPipe } from '@/core/pipe/first-char-upper/first-char-upper.pipe';
import { JsonParsePipe } from '@/core/pipe/jsonParse/json-parse.pipe';
import { OcsStatusBadgeClassPipe } from '@/core/pipe/ocs-status-badge-class/ocs-status-badge-class.pipe';
import { SafeHtmlPipe } from '@/core/pipe/safe-html/safe-html.pipe';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

const SHARED_DECLARATIONS = [
  // Directives
  BackButtonDirective,
  BackToListDirective,
  GridListEnhancementsDirective,
  IsSuperAdminDirective,
  // Pipes
  AvatarInitialsPipe,
  DateFormatPipe,
  FirstCharUpperPipe,
  JsonParsePipe,
  OcsStatusBadgeClassPipe,
  SafeHtmlPipe
];

@NgModule({
  imports: [
    CommonModule,
    LaddaModule.forRoot({
      style: 'expand-right',
      spinnerColor: 'blue',
      spinnerSize: 25,
      spinnerLines: 12
    }),
    NgxSpinnerModule.forRoot({ type: 'ball-scale-multiple' })
  ],
  declarations: SHARED_DECLARATIONS,
  exports: [NgxSpinnerModule, LaddaModule, ...SHARED_DECLARATIONS]
})
export class ShareModule {}
