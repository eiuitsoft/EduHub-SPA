import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TranslateModule } from '@ngx-translate/core';
import { ShareModule } from '@/core/services/shared/share.module';
import { DevExtremeShareModule } from '@/core/services/shared/devextreme/devextreme-share.module';
import { OcsDeviceInfo } from '@/core/models/ocs/ocs-device-info';
import { makeOcsDeviceInfo } from './ocs-device-info.mock';
import { OcsDeviceInfoComponent } from './ocs-device-info.component';

describe('OcsDeviceInfoComponent', () => {
  let fixture: ComponentFixture<OcsDeviceInfoComponent>;

  function render(device: OcsDeviceInfo | null): HTMLElement {
    fixture.componentInstance.device = device;
    fixture.componentInstance.ngOnChanges();
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OcsDeviceInfoComponent],
      imports: [
        TranslateModule.forRoot(),
        DevExtremeShareModule,
        ShareModule,
        NoopAnimationsModule
      ]
    });
    fixture = TestBed.createComponent(OcsDeviceInfoComponent);
  });

  it('renders a heading per section', () => {
    const el = render(makeOcsDeviceInfo());
    const headings = Array.from(el.querySelectorAll('h5')).map((h) => h.textContent?.trim());
    expect(headings.length).toBe(12);
    expect(headings[0]).toBe('OCS.DETAIL.SECTION.DEVICE');
  });

  it('shows the product key inside a read-only text box', () => {
    const el = render(makeOcsDeviceInfo());
    const values = Array.from(el.querySelectorAll('input.dx-texteditor-input')).map(
      (i) => (i as HTMLInputElement).value
    );
    expect(values).toContain('FAKE-KEY-0000-1111');
  });

  it('renders remote_url and full_url as safe new-tab links with a caption', () => {
    const el = render(makeOcsDeviceInfo());
    const anchors = Array.from(el.querySelectorAll('a[target="_blank"]')) as HTMLAnchorElement[];
    const hrefs = anchors.map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('https://mesh.example.test/remote?token=fake');
    expect(hrefs).toContain('https://mesh.example.test/full?token=fake');
    anchors.forEach((a) => {
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
      expect(a.textContent).toContain('OCS.DETAIL.LINK_OPEN');
      expect(a.textContent).not.toContain('mesh.example.test');
    });
  });

  it('renders embedded grids for arrays and hides empty ones', () => {
    const full = render(makeOcsDeviceInfo());
    const fullGrids = full.querySelectorAll('dx-data-grid').length;

    fixture = TestBed.createComponent(OcsDeviceInfoComponent);
    const trimmed = render(
      makeOcsDeviceInfo({ graphics: [], networks: [], recent_commands: [] })
    );
    expect(trimmed.querySelectorAll('dx-data-grid').length).toBe(fullGrids - 3);
    expect(trimmed.textContent).not.toContain('OCS.DETAIL.SECTION.GRAPHICS');
  });

  it('shows the empty message without data', () => {
    expect(render(null).textContent).toContain('OCS.DETAIL.NO_INFO');
  });
});
