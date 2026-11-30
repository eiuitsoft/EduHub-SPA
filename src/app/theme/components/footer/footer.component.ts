import { Component, HostBinding } from '@angular/core';
import { environment } from 'environments/environment';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  @HostBinding('class') classes = 'main-footer';

  protected readonly appVersion = environment.APP_VERSION;
  protected readonly currentYear = new Date().getFullYear();
}
