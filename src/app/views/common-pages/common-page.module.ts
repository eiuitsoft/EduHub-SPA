import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxButtonModule,
  DxPopupModule,
  DxScrollViewModule,
  DxValidatorModule
} from 'devextreme-angular';
import { ShareModule } from '@/core/services/shared/share.module';
import { AccessDeniedComponent } from './components/access-denied/access-denied.component';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { ButtonAddComponent } from './components/button-add/button-add.component';
import { ButtonCancelComponent } from './components/button-cancel/button-cancel.component';
import { ButtonColumnChooserComponent } from './components/button-column-chooser/button-column-chooser.component';
import { ButtonDeleteComponent } from './components/button-delete/button-delete.component';
import { ButtonRefreshComponent } from './components/button-refresh/button-refresh.component';
import { ButtonSaveComponent } from './components/button-save/button-save.component';
import { EmptyBoxComponent } from './components/empty-box/empty-box.component';
import { TruncateTextComponent } from './components/truncate-text/truncate-text.component';

const COMMON_COMPONENTS = [
  AccessDeniedComponent,
  BreadcrumbComponent,
  ButtonAddComponent,
  ButtonCancelComponent,
  ButtonColumnChooserComponent,
  ButtonDeleteComponent,
  ButtonRefreshComponent,
  ButtonSaveComponent,
  EmptyBoxComponent,
  TruncateTextComponent
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    TranslateModule,
    DxButtonModule,
    DxPopupModule,
    DxScrollViewModule,
    DxValidatorModule,
    ShareModule
  ],
  declarations: COMMON_COMPONENTS,
  exports: COMMON_COMPONENTS
})
export class CommonPageModule {}
