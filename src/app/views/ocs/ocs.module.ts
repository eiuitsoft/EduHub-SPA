import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { OcsRoutingModule } from './ocs-routing.module';
import { OcsCommandListComponent } from './ocs-command-list/ocs-command-list.component';
import { OcsDeviceDetailComponent } from './ocs-device-detail/ocs-device-detail.component';
import { OcsDeviceListComponent } from './ocs-device-list/ocs-device-list.component';

/** Module lazy-load khu vực OCS (danh sách máy, chi tiết máy, lịch sử lệnh). */
@NgModule({
  declarations: [
    OcsDeviceListComponent,
    OcsDeviceDetailComponent,
    OcsCommandListComponent
  ],
  imports: [CommonModule, TranslateModule, OcsRoutingModule]
})
export class OcsModule {}
