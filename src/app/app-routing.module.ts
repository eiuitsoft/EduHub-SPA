import { NgModule } from '@angular/core';
import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './theme/layout/layout.component';
import { AccessDeniedComponent } from './views/common-pages/components/access-denied/access-denied.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: '',
    runGuardsAndResolvers: 'always',
    component: LayoutComponent,
    canActivate: [AuthGuard], // Đảm bảo người dùng đã đăng nhập
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./views/dashboard/dashboard.module').then(
            (m) => m.DashboardModule
          )
      },
      {
        // Khu vực OCS: quyền kiểm tra ở từng route bằng PermissionGuard
        path: 'ocs',
        loadChildren: () =>
          import('./views/ocs/ocs.module').then((m) => m.OcsModule)
      }
    ]
  },
  {
    path: 'access-denied',
    pathMatch: 'full',
    component: AccessDeniedComponent
  },
  { path: '**', redirectTo: 'dashboard' }
];

const config: ExtraOptions = {
  useHash: true
};

@NgModule({
  imports: [RouterModule.forRoot(routes, config)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
