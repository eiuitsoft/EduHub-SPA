import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import {
  catchError,
  distinctUntilChanged,
  map,
  switchMap,
  takeUntil,
  tap
} from 'rxjs/operators';
import {
  OcsCommandStatusList,
  OcsStatusItem
} from '@/core/constants/ocs-status.const';
import { OcsCommand } from '@/core/models/ocs/ocs-command';
import { OcsCommandList } from '@/core/models/ocs/ocs-command-list';
import { OcsService } from '@/core/services/ocs/ocs.service';

/** Một lựa chọn trong dropdown lọc máy. */
interface DeviceFilterOption {
  name: string;
}

/**
 * Màn hình lịch sử lệnh OCS.
 * Nguồn sự thật cho bộ lọc là query param ?device=: đổi dropdown chỉ cập nhật URL,
 * việc tải lại dữ liệu chạy từ luồng queryParamMap nên nút Back/Forward cũng hoạt động.
 * Xóa lựa chọn máy (null) nghĩa là xem lệnh của tất cả máy.
 */
@Component({
  selector: 'app-ocs-command-list',
  templateUrl: './ocs-command-list.component.html'
})
export class OcsCommandListComponent implements OnInit, OnDestroy {
  private readonly _ocs = inject(OcsService);
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _translateService = inject(TranslateService);

  private readonly _destroy$ = new Subject<void>();

  // Mỗi lần phát giá trị là một lần tải lệnh; switchMap hủy request cũ để kết quả trễ không ghi đè bộ lọc mới
  private readonly _load$ = new Subject<string | null>();

  commands: OcsCommand[] = [];
  isLoading = false;
  selectedDevice: string | null = null;
  deviceOptions: DeviceFilterOption[] = [];

  /** Nguồn lookup cho cột trạng thái, tên đã dịch để bộ lọc hiển thị chữ thay vì mã. */
  commandStatusDataSource: OcsStatusItem[] = [...OcsCommandStatusList];

  ngOnInit(): void {
    this._translateCommandStatuses();
    // Đổi ngôn ngữ thì dịch lại nguồn lookup
    this._translateService.onLangChange
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => this._translateCommandStatuses());

    this._listenLoadRequests();
    this._loadDeviceOptions();

    // Đọc ?device= mỗi lần đổi; distinctUntilChanged tránh tải lại khi chỉ có param khác thay đổi
    this._route.queryParamMap
      .pipe(
        map((params) => params.get('device') || null),
        distinctUntilChanged(),
        takeUntil(this._destroy$)
      )
      .subscribe((device) => {
        this.selectedDevice = device;
        this._load$.next(device);
      });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  /** Người dùng chọn/xóa máy: chỉ đổi URL (replaceUrl để không tạo thêm mục lịch sử trình duyệt). */
  onDeviceFilterChange(device: string | null): void {
    const normalized = device || null;
    if (normalized === this.selectedDevice) {
      return;
    }
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { device: normalized },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  onRefresh(): void {
    this._load$.next(this.selectedDevice);
  }

  private _translateCommandStatuses(): void {
    this.commandStatusDataSource = OcsCommandStatusList.map((item) => ({
      ...item,
      name: this._translateService.instant(item.name)
    }));
  }

  private _listenLoadRequests(): void {
    this._load$
      .pipe(
        tap(() => (this.isLoading = true)),
        switchMap((device) =>
          this._ocs.getCommands(device || undefined).pipe(
            // Lỗi HTTP đã do interceptor thông báo; bắt tại đây để luồng _load$ không bị kết thúc và grid vẫn dùng được
            catchError(() => of(null))
          )
        ),
        takeUntil(this._destroy$)
      )
      .subscribe((result: OcsCommandList | null) => {
        this.commands = result?.commands ?? [];
        this.isLoading = false;
      });
  }

  /** Lấy danh sách máy cho dropdown; lỗi để interceptor xử lý, dropdown chỉ rỗng. */
  private _loadDeviceOptions(): void {
    this._ocs
      .getDevices()
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (result) => {
          this.deviceOptions = result.devices
            .map((device) => device.name)
            .sort((a, b) => a.localeCompare(b))
            .map((name): DeviceFilterOption => ({ name }));
        },
        error: () => {
          // Giữ dropdown rỗng; không chặn việc xem lịch sử lệnh
        }
      });
  }
}
