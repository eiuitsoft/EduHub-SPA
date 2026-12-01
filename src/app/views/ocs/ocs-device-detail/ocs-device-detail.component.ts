import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { EMPTY, Subject } from 'rxjs';
import {
  catchError,
  filter,
  map,
  switchMap,
  takeUntil,
  tap
} from 'rxjs/operators';
import { OcsPermissionConst } from '@/core/constants/ocs-permission.const';
import { OcsDeviceInfo } from '@/core/models/ocs/ocs-device-info';
import { OcsSoftwareItem } from '@/core/models/ocs/ocs-software-item';
import { OcsService } from '@/core/services/ocs/ocs.service';
import { TokenService } from '@/core/services/token/token.service';
import { hasPermission } from '@/core/utils/user-role.util';

/** Hai tab của màn hình chi tiết máy; trùng tên template dxTemplate trong html. */
type OcsDeviceDetailTab = 'info' | 'software';

/** Một tab của dx-tab-panel: template là tên dxTemplate, titleKey là khóa i18n, title là chữ đã dịch. */
interface OcsDeviceDetailTabItem {
  titleKey: string;
  title: string;
  template: OcsDeviceDetailTab;
}

/**
 * Màn hình chi tiết máy OCS: đọc :name từ route, hiển thị tab Thông tin và Phần mềm.
 * Phần mềm chỉ tải khi mở tab lần đầu và user có quyền ocs.software.read.
 */
@Component({
  selector: 'app-ocs-device-detail',
  templateUrl: './ocs-device-detail.component.html'
})
export class OcsDeviceDetailComponent implements OnInit, OnDestroy {
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _ocsService = inject(OcsService);
  private readonly _tokenService = inject(TokenService);
  private readonly _translateService = inject(TranslateService);

  // Quản lý hủy subscription khi rời màn hình (EIU-FE-COMP-02)
  private readonly _destroy$ = new Subject<void>();

  /** Tên máy hiện tại, lấy từ route :name; cũng là tiêu đề breadcrumb. */
  deviceName = '';
  device: OcsDeviceInfo | null = null;
  isLoading = false;
  /** true khi API trả 404: hiển thị thông báo không tìm thấy thay cho nội dung. */
  isNotFound = false;

  // Quyền được tính một lần lúc khởi tạo để template chỉ đọc field
  canReadSoftware = false;
  canViewCommands = false;

  /** Giữ nguyên reference mảng tabs — đổi reference sẽ khiến dx-tab-panel tạo lại tab con. */
  readonly tabs: OcsDeviceDetailTabItem[] = [];

  software: OcsSoftwareItem[] = [];
  isSoftwareLoading = false;
  private _isSoftwareLoaded = false;

  ngOnInit(): void {
    const user = this._tokenService.userToken;
    this.canReadSoftware = hasPermission(user, OcsPermissionConst.SOFTWARE_READ);
    this.canViewCommands = hasPermission(user, OcsPermissionConst.COMMANDS_READ);

    // Tab Phần mềm chỉ có khi user có quyền ocs.software.read
    this.tabs.push({ titleKey: 'OCS.TAB.INFO', title: '', template: 'info' });
    if (this.canReadSoftware) {
      this.tabs.push({
        titleKey: 'OCS.TAB.SOFTWARE',
        title: '',
        template: 'software'
      });
    }
    this._translateTabs();
    this._translateService.onLangChange
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => this._translateTabs());

    // Mỗi lần :name đổi (chuyển sang máy khác) sẽ tải lại thông tin máy
    this._route.paramMap
      .pipe(
        map((params) => params.get('name') ?? ''),
        filter((name) => name !== ''),
        tap((name) => this._resetState(name)),
        switchMap((name) => this._loadDevice(name)),
        takeUntil(this._destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  /** Đổi tab; tab Phần mềm chỉ gọi API ở lần mở đầu tiên. */
  onSelectTab(tab: OcsDeviceDetailTab): void {
    if (tab === 'software') {
      this._loadSoftwareOnce();
    }
  }

  /** Sự kiện đổi tab của dx-tab-panel; bỏ qua khi không có tab được chọn. */
  onTabChanged(tab: OcsDeviceDetailTab | undefined): void {
    if (tab) {
      this.onSelectTab(tab);
    }
  }

  /** Mở lịch sử lệnh đã lọc theo máy hiện tại. */
  onViewCommandHistory(): void {
    this._router.navigate(['/ocs/commands'], {
      queryParams: { device: this.deviceName }
    });
  }

  private _translateTabs(): void {
    this.tabs.forEach((tab) => {
      tab.title = this._translateService.instant(tab.titleKey) || tab.titleKey;
    });
  }

  /** Xóa trạng thái của máy cũ trước khi tải máy mới. */
  private _resetState(name: string): void {
    this.deviceName = name;
    this.device = null;
    this.isNotFound = false;
    this.software = [];
    this.isSoftwareLoading = false;
    this._isSoftwareLoaded = false;
  }

  private _loadDevice(name: string) {
    this.isLoading = true;
    return this._ocsService.getDevice(name).pipe(
      tap((device) => {
        this.device = device;
        this.isLoading = false;
      }),
      catchError((error: HttpErrorResponse) => {
        this.isLoading = false;
        // Chỉ xử lý 404 tại chỗ; lỗi khác đã được ApiInterceptor báo
        this.isNotFound = error.status === HttpStatusCode.NotFound;
        return EMPTY;
      })
    );
  }

  private _loadSoftwareOnce(): void {
    // Không tải khi thiếu quyền, đã tải xong, hoặc đang tải
    if (!this.canReadSoftware || this._isSoftwareLoaded || this.isSoftwareLoading) {
      return;
    }

    const name = this.deviceName;
    this.isSoftwareLoading = true;
    this._ocsService
      .getSoftware(name)
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (list) => {
          // Bỏ qua phản hồi nếu user đã chuyển sang máy khác trong lúc chờ
          if (name !== this.deviceName) {
            return;
          }
          this.software = list.apps ?? [];
          this._isSoftwareLoaded = true;
          this.isSoftwareLoading = false;
        },
        error: () => {
          // Lỗi đã được ApiInterceptor báo; cho phép thử lại khi mở tab lần sau
          if (name === this.deviceName) {
            this.isSoftwareLoading = false;
          }
        }
      });
  }
}
