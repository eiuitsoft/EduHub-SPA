import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { OcsDeviceList } from '@/core/models/ocs/ocs-device-list';
import { OcsDevice } from '@/core/models/ocs/ocs-device';
import { OcsService } from '@/core/services/ocs/ocs.service';
import { CommonPageModule } from '@/views/common-pages/common-page.module';
import { ShareModule } from '@/core/services/shared/share.module';
import { DevExtremeShareModule } from '@/core/services/shared/devextreme/devextreme-share.module';
import { of, throwError } from 'rxjs';
import { OcsDeviceListComponent } from './ocs-device-list.component';

/** Tạo máy giả lập tối thiểu cho grid; chỉ điền các trường component dùng. */
function makeDevice(id: number, name: string, isOnline: boolean): OcsDevice {
  return {
    id,
    name,
    is_online: isOnline,
    state: isOnline ? 'ONLINE' : 'OFFLINE',
    last_seen: '2026-11-30 08:00:00',
    ip_address: '10.0.0.' + id,
    os: { name: 'Windows 11', version: '22H2', arch: 'x64' },
    user: { user_id: 'user' + id, workgroup: null, domain: null }
  } as OcsDevice;
}

function makeList(devices: OcsDevice[]): OcsDeviceList {
  return {
    status: 'success',
    total: devices.length,
    online_count: devices.filter((d) => d.is_online).length,
    offline_count: devices.filter((d) => !d.is_online).length,
    devices,
    timestamp: '2026-11-30 08:00:00'
  };
}

describe('OcsDeviceListComponent', () => {
  let fixture: ComponentFixture<OcsDeviceListComponent>;
  let component: OcsDeviceListComponent;
  let ocsService: jasmine.SpyObj<OcsService>;

  function createComponent(): void {
    fixture = TestBed.createComponent(OcsDeviceListComponent);
    component = fixture.componentInstance;
    // ngOnInit tự gọi getDevices lần đầu
    fixture.detectChanges();
  }

  beforeEach(() => {
    ocsService = jasmine.createSpyObj<OcsService>('OcsService', ['getDevices']);
    TestBed.configureTestingModule({
      declarations: [OcsDeviceListComponent],
      imports: [
        DevExtremeShareModule,
        ShareModule,
        CommonPageModule,
        TranslateModule.forRoot(),
        RouterTestingModule,
        NoopAnimationsModule
      ],
      providers: [{ provide: OcsService, useValue: ocsService }]
    });
  });

  it('renders one grid row per device from OcsService', async () => {
    const devices = [makeDevice(1, 'PC-LAB1-01', true), makeDevice(2, 'PC-LAB1-02', false)];
    ocsService.getDevices.and.returnValue(of(makeList(devices)));

    createComponent();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(ocsService.getDevices).toHaveBeenCalledTimes(1);
    expect(component.devices.length).toBe(2);

    const rows = fixture.nativeElement.querySelectorAll('tr.dx-data-row');
    expect(rows.length).toBe(2);
    // Không còn cột STT "#"
    const headers = Array.from(
      fixture.nativeElement.querySelectorAll('td[role="columnheader"]')
    ).map((h: any) => h.textContent.trim());
    expect(headers).not.toContain('#');
  });

  it('renders name links, status badges and readable last_seen', async () => {
    const devices = [makeDevice(1, 'PC-LAB1-01', true), makeDevice(2, 'PC-LAB1-02', false)];
    ocsService.getDevices.and.returnValue(of(makeList(devices)));

    createComponent();
    await fixture.whenStable();
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.card.card-eiu-primary.card-outline app-button-column-chooser')).not.toBeNull();
    expect(root.querySelector('.card.card-eiu-primary.card-outline app-button-refresh')).not.toBeNull();
    expect(root.querySelector('dx-data-grid.grid-with-column-chooser')).not.toBeNull();
    expect(root.querySelector('tr.dx-data-row a.text-primary')?.textContent?.trim()).toBe('PC-LAB1-01');
    const badges = Array.from(root.querySelectorAll('tr.dx-data-row span.badge'));
    expect(badges.map((b) => b.classList.contains('badge-success'))).toEqual([true, false]);
    // Trạng thái hiển thị chữ đã dịch (qua lookup), không phải true/false
    expect(badges.map((b) => b.textContent?.trim())).toEqual([
      'OCS.STATUS.ONLINE',
      'OCS.STATUS.OFFLINE'
    ]);
    expect(root.textContent).toContain('30/11/2026 08:00:00');
  });

  it('refresh re-calls getDevices and shows the new data', async () => {
    ocsService.getDevices.and.returnValues(
      of(makeList([makeDevice(1, 'PC-LAB1-01', true)])),
      of(makeList([makeDevice(1, 'PC-LAB1-01', true), makeDevice(2, 'PC-LAB1-02', true)]))
    );

    createComponent();
    component.onRefresh();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(ocsService.getDevices).toHaveBeenCalledTimes(2);
    expect(component.devices.length).toBe(2);
    expect(component.isLoading).toBeFalse();
  });

  it('error branch: resets counts, stops loading and keeps the grid usable (empty)', async () => {
    ocsService.getDevices.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    createComponent();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.devices).toEqual([]);
    expect(component.isLoading).toBeFalse();
    // Grid vẫn tồn tại để người dùng bấm làm mới lại
    expect(fixture.nativeElement.querySelector('dx-data-grid')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('tr.dx-data-row').length).toBe(0);
  });
});
