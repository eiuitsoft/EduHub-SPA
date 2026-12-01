import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, ParamMap, Router, convertToParamMap } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { OcsCommand } from '@/core/models/ocs/ocs-command';
import { OcsCommandList } from '@/core/models/ocs/ocs-command-list';
import { OcsDeviceList } from '@/core/models/ocs/ocs-device-list';
import { OcsService } from '@/core/services/ocs/ocs.service';
import { CommonPageModule } from '@/views/common-pages/common-page.module';
import { ShareModule } from '@/core/services/shared/share.module';
import { DevExtremeShareModule } from '@/core/services/shared/devextreme/devextreme-share.module';
import { OcsCommandListComponent } from './ocs-command-list.component';

describe('OcsCommandListComponent', () => {
  let fixture: ComponentFixture<OcsCommandListComponent>;
  let component: OcsCommandListComponent;
  let ocs: jasmine.SpyObj<OcsService>;
  let router: jasmine.SpyObj<Router>;
  let queryParams$: BehaviorSubject<ParamMap>;

  beforeEach(async () => {
    ocs = jasmine.createSpyObj<OcsService>('OcsService', ['getCommands', 'getDevices']);
    ocs.getCommands.and.returnValue(of(commandList(2)));
    ocs.getDevices.and.returnValue(of(deviceList));

    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    router.navigate.and.returnValue(Promise.resolve(true));

    queryParams$ = new BehaviorSubject<ParamMap>(convertToParamMap({}));

    await TestBed.configureTestingModule({
      imports: [DevExtremeShareModule, ShareModule, CommonPageModule, TranslateModule.forRoot()],
      declarations: [OcsCommandListComponent],
      providers: [
        { provide: OcsService, useValue: ocs },
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: queryParams$.asObservable() }
        }
      ]
    }).compileComponents();
  });

  /** Tạo component và chạy change detection lần đầu (kích hoạt ngOnInit). */
  function createComponent(): void {
    fixture = TestBed.createComponent(OcsCommandListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  /** Số dòng dữ liệu DevExtreme đã render trong DOM. */
  function renderedRowCount(): number {
    return fixture.nativeElement.querySelectorAll('tr.dx-data-row').length;
  }

  it('renders command rows returned by the API', async () => {
    createComponent();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.commands.length).toBe(2);
    expect(renderedRowCount()).toBe(2);
  });

  it('renders the status as a badge and dates in a readable format', async () => {
    createComponent();
    await fixture.whenStable();
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('tr.dx-data-row span.badge');
    expect(badge.classList).toContain('badge-success');
    // Trạng thái hiển thị chữ đã dịch (qua lookup)
    expect(badge.textContent.trim()).toBe('OCS.COMMAND_STATUS.COMPLETED');
    expect(fixture.nativeElement.textContent).toContain('30/11/2026 08:00:00');
  });

  it('wraps the screen in the EIU card layout with a breadcrumb and refresh button', () => {
    createComponent();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('app-breadcrumb')).not.toBeNull();
    expect(root.querySelector('.card.card-eiu-primary.card-outline app-button-refresh')).not.toBeNull();
    expect(root.querySelector('.card-header dx-select-box')).not.toBeNull();
    expect(root.querySelector('.card-header app-button-column-chooser')).not.toBeNull();

    // Bấm làm mới tải lại lệnh theo bộ lọc hiện tại
    ocs.getCommands.calls.reset();
    component.onRefresh();
    expect(ocs.getCommands).toHaveBeenCalled();
  });

  it('preselects ?device= and loads commands for that device', () => {
    queryParams$.next(convertToParamMap({ device: 'PC-LAB1-05' }));

    createComponent();

    expect(component.selectedDevice).toBe('PC-LAB1-05');
    expect(ocs.getCommands).toHaveBeenCalledWith('PC-LAB1-05');
  });

  it('clearing the device filter removes ?device= and loads all devices', () => {
    queryParams$.next(convertToParamMap({ device: 'PC-LAB1-05' }));
    createComponent();
    ocs.getCommands.calls.reset();

    component.onDeviceFilterChange(null);

    expect(router.navigate).toHaveBeenCalledWith(
      [],
      jasmine.objectContaining({ queryParams: { device: null }, replaceUrl: true })
    );

    queryParams$.next(convertToParamMap({}));

    expect(component.selectedDevice).toBeNull();
    expect(ocs.getCommands).toHaveBeenCalledWith(undefined);
  });

  it('changing the filter replaces the URL and reloads the chosen device', () => {
    createComponent();
    ocs.getCommands.calls.reset();

    component.onDeviceFilterChange('PC-LAB2-01');

    expect(router.navigate).toHaveBeenCalledWith(
      [],
      jasmine.objectContaining({
        queryParams: { device: 'PC-LAB2-01' },
        replaceUrl: true
      })
    );

    // Router phát lại queryParamMap sau khi điều hướng; mô phỏng bước này để kích hoạt tải lại
    queryParams$.next(convertToParamMap({ device: 'PC-LAB2-01' }));

    expect(ocs.getCommands).toHaveBeenCalledWith('PC-LAB2-01');
  });

  it('keeps the grid usable after a failed load', () => {
    ocs.getCommands.and.returnValues(
      throwError(() => new Error('server error')),
      of(commandList(2))
    );
    createComponent();

    // Lỗi đã được bắt: danh sách rỗng, không còn trạng thái loading
    expect(component.commands).toEqual([]);
    expect(component.isLoading).toBeFalse();

    // Người dùng vẫn đổi bộ lọc và tải lại được
    component.onDeviceFilterChange('PC-LAB1-05');
    queryParams$.next(convertToParamMap({ device: 'PC-LAB1-05' }));

    expect(ocs.getCommands).toHaveBeenCalledTimes(2);
    expect(component.commands.length).toBe(2);
  });
});

/** Dựng một lệnh đủ trường theo model OcsCommand. */
function command(id: number): OcsCommand {
  return {
    id,
    device_name: 'PC-LAB1-05',
    target_hardware_id: 10,
    command: 'take_screenshot',
    status: 'COMPLETED',
    created_at: '2026-11-30 08:00:00',
    executed_at: '2026-11-30 08:00:05',
    params: '',
    operation_log_id: null,
    equipment_id: null,
    expires_at: null
  };
}

/** Dựng kết quả GET /app/ocs/commands với số lệnh cho trước. */
function commandList(count: number): OcsCommandList {
  return {
    status: 'success',
    total: count,
    commands: Array.from({ length: count }, (_, index) => command(index + 1))
  };
}

const deviceList: OcsDeviceList = {
  status: 'success',
  total: 2,
  online_count: 0,
  offline_count: 0,
  devices: [{ name: 'PC-LAB1-05' }, { name: 'PC-LAB2-01' }] as OcsDeviceList['devices'],
  timestamp: '2026-11-30 08:00:00'
};
