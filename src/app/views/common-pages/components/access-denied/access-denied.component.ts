import { Component, inject } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-access-denied',
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.css']
})
export class AccessDeniedComponent {
  private readonly _service = inject(KeycloakService);

  async backToHome(): Promise<void> {
    await this._service.logout();
    window.location.href = '/';
  }
}
