import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  private readonly _router = inject(Router);
  private readonly _keycloak = inject(KeycloakService);

  constructor() {
    this.onAuthLogout();
  }

  ngOnInit() {
    // AuthGuard trên các route đã chịu trách nhiệm kiểm tra đăng nhập và chuyển hướng Keycloak login khi cần thiết.
    // Không gọi this.checkLogin() ở đây để tránh ghi đè URL ban đầu của user về trang chủ ['/'].
  }

  checkLogin() {
    this._keycloak.isLoggedIn().then((isLoggedIn) => {
      if (!isLoggedIn) {
        this._router.navigate(['/']);
      }
    });
  }

  onAuthLogout() {
    this._keycloak.getKeycloakInstance().onAuthLogout = () => {
      this.checkLogin();
    };
  }
}
