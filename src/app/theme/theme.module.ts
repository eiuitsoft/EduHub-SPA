import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { ProfabricComponentsModule } from '@profabric/angular-components';
import { StoreModule } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { EiuAppLauncherModule, EiuSidebarSharedModule } from 'eiu-app-kit';
import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from './components/header/header.component';
import { LanguageComponent } from './components/header/language/language.component';
import { UserComponent } from './components/header/user/user.component';
import { MenuItemComponent } from './components/menu-item/menu-item.component';
import { MenuSidebarComponent } from './components/menu-sidebar/menu-sidebar.component';
import { LayoutComponent } from './layout/layout.component';
import { authReducer } from './store/auth/reducer';
import { uiReducer } from './store/ui/reducer';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    BrowserModule,
    HttpClientModule,
    ReactiveFormsModule,
    StoreModule.forRoot({ auth: authReducer, ui: uiReducer }),
    ProfabricComponentsModule,
    TranslateModule,
    EiuSidebarSharedModule,
    EiuAppLauncherModule
  ],
  declarations: [
    HeaderComponent,
    MenuSidebarComponent,
    MenuItemComponent,
    LanguageComponent,
    UserComponent,
    FooterComponent,
    LayoutComponent
  ]
})
export class ThemeModule {}
