import { Router } from '@angular/router';
import { BackToListDirective } from './back-to-list.directive';

describe('Directive: BackToList', () => {
  let router: jasmine.SpyObj<Router>;
  let directive: BackToListDirective;

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['navigateByUrl']);
    directive = new BackToListDirective(router);
  });

  it('should create an instance', () => {
    expect(directive).toBeTruthy();
  });

  it('should navigate to the explicit list route when provided', () => {
    directive.listRoute = '/ocs/devices';
    directive.onClick();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/ocs/devices');
  });

  it('should fall back to the default route when there is no internal history', () => {
    directive.listRoute = null;
    spyOnProperty(document, 'referrer', 'get').and.returnValue('');
    directive.onClick();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/ocs/devices');
  });
});
