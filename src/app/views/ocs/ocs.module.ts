import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CommonPageModule } from '@/views/common-pages/common-page.module';
import { ShareModule } from '@/core/services/shared/share.module';
import { DevExtremeShareModule } from '@/core/services/shared/devextreme/devextreme-share.module';
import { OcsRoutingModule } from './ocs-routing.module';
import { OcsCommandListComponent } from './ocs-command-list/ocs-command-list.component';
import { OcsDeviceDetailComponent } from './ocs-device-detail/ocs-device-detail.component';
import { OcsDeviceInfoComponent } from './ocs-device-detail/ocs-device-info/ocs-device-info.component';
import { OcsDeviceListComponent } from './ocs-device-list/ocs-device-list.component';

/** Module lazy-load khu vực OCS (danh sách máy, chi tiết máy, lịch sử lệnh). */
@NgModule({
  declarations: [
    OcsDeviceListComponent,
    OcsDeviceDetailComponent,
    OcsDeviceInfoComponent,
    OcsCommandListComponent
  ],
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule,
    CommonPageModule,
    ShareModule,
    DevExtremeShareModule,
    OcsRoutingModule
  ]
})
export class OcsModule {}
