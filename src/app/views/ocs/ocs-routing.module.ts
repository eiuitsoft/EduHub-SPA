import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PermissionGuard } from '@/core/guards/permission.guard';
import { OcsPermissionConst } from '@/core/constants/ocs-permission.const';
import { OcsCommandListComponent } from './ocs-command-list/ocs-command-list.component';
import { OcsDeviceDetailComponent } from './ocs-device-detail/ocs-device-detail.component';
import { OcsDeviceListComponent } from './ocs-device-list/ocs-device-list.component';

// Mỗi route kiểm tra quyền riêng; xem PermissionGuard để biết cách so khớp.
const routes: Routes = [
  { path: '', redirectTo: 'devices', pathMatch: 'full' },
  {
    path: 'devices',
    component: OcsDeviceListComponent,
    canActivate: [PermissionGuard],
    data: {
      permissions: [OcsPermissionConst.DEVICES_READ],
      titleKey: 'PAGE_TITLE.OCS_DEVICES'
    }
  },
  {
    path: 'devices/:name',
    component: OcsDeviceDetailComponent,
    canActivate: [PermissionGuard],
    data: {
      permissions: [OcsPermissionConst.DEVICES_READ],
      titleKey: 'PAGE_TITLE.OCS_DEVICE_DETAIL'
    }
  },
  {
    // Hỗ trợ ?device= để lọc lịch sử theo máy
    path: 'commands',
    component: OcsCommandListComponent,
    canActivate: [PermissionGuard],
    data: {
      permissions: [OcsPermissionConst.COMMANDS_READ],
      titleKey: 'PAGE_TITLE.OCS_COMMANDS'
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OcsRoutingModule {}
