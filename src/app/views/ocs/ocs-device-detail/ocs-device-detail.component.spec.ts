import { HttpErrorResponse } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { UserToken } from '@/core/models/user/user-token';
import { OcsDeviceInfo } from '@/core/models/ocs/ocs-device-info';
import { OcsSoftwareList } from '@/core/models/ocs/ocs-software-list';
import { OcsService } from '@/core/services/ocs/ocs.service';
import { TokenService } from '@/core/services/token/token.service';
import { OcsDeviceInfoComponent } from './ocs-device-info/ocs-device-info.component';
import { OcsDeviceDetailComponent } from './ocs-device-detail.component';

const DEVICE_NAME = 'PC-LAB1-05';

/** Máy mẫu: mac_address rỗng và asset_tag null để kiểm tra việc ẩn trường. */
const MOCK_DEVICE = {
  status: 'success',
  name: DEVICE_NAME,
  is_online: true,
  last_seen: '2026-11-30 08:00:00',
  ip_address: '10.0.0.5',
  mac_address: '',
  os: { name: 'Windows 11', version: '23H2', arch: null },
  hardware: {
    manufacturer: 'Dell',
    model: 'OptiPlex 7090',
    serial_number: 'SN123',
    bios_version: '1.2.3',
    asset_tag: null,
    cpu: 'Intel i5',
    cpu_cores: 8,
    memory_mb: null,
    memory_gb: 16
  },
  user: { user_id: 'nguyen.a', workgroup: null, domain: 'EIU' },
  last_inventory: '2026-11-29 10:00:00',
  agent_version: '2.6.0'
} as OcsDeviceInfo;

const MOCK_SOFTWARE: OcsSoftwareList = {
  status: 'success',
  devices_count: 1,
  devices: [DEVICE_NAME],
  total_apps: 1,
  apps: [
    {
      name: 'Chrome',
      publisher: 'Google',
      version: '130',
      exe_name: 'chrome.exe',
      full_path: '',
      run_command: '',
      icon: '',
      category: 'Trình duyệt',
      devices: [DEVICE_NAME]
    }
  ]
};

describe('OcsDeviceDetailComponent', () => {
  let fixture: ComponentFixture<OcsDeviceDetailComponent>;
  let ocsService: jasmine.SpyObj<OcsService>;
  let router: jasmine.SpyObj<Router>;
  let tokenService: { userToken?: Partial<UserToken> };

  /** Dựng màn hình với quyền và phản hồi API giả lập. */
  function setup(
    permissions: string[],
    device: ReturnType<OcsService['getDevice']>
  ): void {
    tokenService = {
      userToken: {
        userId: 'u1',
        fullName: '',
        email: '',
        picture: '',
        roles: [],
        permissions
      }
    };
    ocsService = jasmine.createSpyObj<OcsService>('OcsService', [
      'getDevice',
      'getSoftware'
    ]);
    ocsService.getDevice.and.returnValue(device);
    ocsService.getSoftware.and.returnValue(of(MOCK_SOFTWARE));
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);

    TestBed.configureTestingModule({
      declarations: [OcsDeviceDetailComponent, OcsDeviceInfoComponent],
      imports: [TranslateModule.forRoot()],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: new BehaviorSubject(
              convertToParamMap({ name: DEVICE_NAME })
            ).asObservable()
          }
        },
        { provide: OcsService, useValue: ocsService },
        { provide: TokenService, useValue: tokenService },
        { provide: Router, useValue: router }
      ],
      // DevExtreme (dx-*) không cần render thật trong unit test
      schemas: [NO_ERRORS_SCHEMA]
    });

    fixture = TestBed.createComponent(OcsDeviceDetailComponent);
    fixture.detectChanges();
  }

  /** Lấy text của các nút tab (đã trim). */
  function tabLabels(): string[] {
    const tabs: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('button.nav-link')
    );
    return tabs.map((tab) => tab.textContent?.trim() ?? '');
  }

  it('renders info fields from mocked data and hides null or empty ones', () => {
    setup(['ocs.devices.read'], of(MOCK_DEVICE));

    const labels: string[] = Array.from(
      fixture.nativeElement.querySelectorAll('dt')
    ).map((dt: any) => dt.textContent.trim());
    const values: string = fixture.nativeElement.textContent;

    expect(ocsService.getDevice).toHaveBeenCalledWith(DEVICE_NAME);
    expect(values).toContain('10.0.0.5');
    expect(values).toContain('OCS.STATUS.ONLINE');
    expect(labels).toContain('OCS.DETAIL.IP_ADDRESS');
    // mac_address rỗng và asset_tag null phải bị ẩn
    expect(labels).not.toContain('OCS.DETAIL.MAC_ADDRESS');
    expect(labels).not.toContain('OCS.DETAIL.ASSET_TAG');
    expect(labels).not.toContain('OCS.DETAIL.WORKGROUP');
  });

  it('hides the Software tab when the user lacks ocs.software.read', () => {
    setup(['ocs.devices.read'], of(MOCK_DEVICE));

    expect(tabLabels()).toEqual(['OCS.TAB.INFO']);
  });

  it('loads software lazily the first time the Software tab opens', () => {
    setup(['ocs.devices.read', 'ocs.software.read'], of(MOCK_DEVICE));
    expect(ocsService.getSoftware).not.toHaveBeenCalled();

    fixture.componentInstance.onSelectTab('software');
    fixture.componentInstance.onSelectTab('software');

    expect(ocsService.getSoftware).toHaveBeenCalledOnceWith(DEVICE_NAME);
    expect(fixture.componentInstance.software).toEqual(MOCK_SOFTWARE.apps);
  });

  it('shows the not-found branch with a back button on HTTP 404', () => {
    setup(
      ['ocs.devices.read'],
      throwError(() => new HttpErrorResponse({ status: 404 }))
    );

    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('OCS.NOT_FOUND');
    expect(fixture.componentInstance.isNotFound).toBeTrue();
    // dx-button là unknown element trong test: nhãn nằm ở property `text`, không ở textContent
    const backButton = fixture.nativeElement.querySelector('dx-button') as any;
    expect(backButton.text).toBe('OCS.BACK_TO_LIST');

    fixture.componentInstance.onBackToList();
    expect(router.navigate).toHaveBeenCalledWith(['/ocs/devices']);
  });

  it('does not show the not-found branch for other HTTP errors', () => {
    setup(
      ['ocs.devices.read'],
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    // Lỗi khác 404 do ApiInterceptor xử lý; màn hình không đổi sang not-found
    expect(fixture.componentInstance.isNotFound).toBeFalse();
    expect(fixture.nativeElement.textContent).not.toContain('OCS.NOT_FOUND');
  });

  it('hides the command history button without ocs.commands.read', () => {
    setup(['ocs.devices.read'], of(MOCK_DEVICE));

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('dx-button')
    ) as any[];
    expect(buttons.map((button) => button.text)).not.toContain(
      'OCS.VIEW_COMMAND_HISTORY'
    );
  });

  it('navigates to command history filtered by device', () => {
    setup(['ocs.devices.read', 'ocs.commands.read'], of(MOCK_DEVICE));

    fixture.componentInstance.onViewCommandHistory();

    expect(router.navigate).toHaveBeenCalledWith(['/ocs/commands'], {
      queryParams: { device: DEVICE_NAME }
    });
  });
});
