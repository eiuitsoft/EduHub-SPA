import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OcsDevice } from '@/core/models/ocs/ocs-device';
import { OcsService } from '@/core/services/ocs/ocs.service';

/** Trạng thái lọc trên màn hình: ALL = không lọc theo online/offline. */
type StatusFilterKey = 'ALL' | 'ONLINE' | 'OFFLINE';

/**
 * Điều kiện lọc DataGrid theo cột is_online (lọc in-memory phía client).
 * ALL dùng null để không thêm điều kiện nào.
 */
const STATUS_CONDITIONS: Record<StatusFilterKey, unknown[] | null> = {
  ALL: null,
  ONLINE: ['is_online', '=', true],
  OFFLINE: ['is_online', '=', false]
};

/**
 * Màn hình danh sách máy OCS.
 * Toàn bộ dữ liệu được tải một lần từ OcsService; tìm kiếm, lọc, sắp xếp và phân trang
 * đều chạy trên client. Không polling: chỉ tải lại khi người dùng bấm Làm mới.
 */
@Component({
  selector: 'app-ocs-device-list',
  templateUrl: './ocs-device-list.component.html'
})
export class OcsDeviceListComponent implements OnInit, OnDestroy {
  private readonly _ocsService = inject(OcsService);

  // Hủy mọi subscription khi rời màn hình (EIU-FE-COMP-02)
  private readonly _destroy$ = new Subject<void>();

  readonly statusOptions: ReadonlyArray<{ value: StatusFilterKey; labelKey: string }> = [
    { value: 'ALL', labelKey: 'OCS.LIST.FILTER_ALL' },
    { value: 'ONLINE', labelKey: 'OCS.STATUS.ONLINE' },
    { value: 'OFFLINE', labelKey: 'OCS.STATUS.OFFLINE' }
  ];

  devices: OcsDevice[] = [];

  // Số liệu lấy từ phản hồi API, không tự đếm lại từ danh sách đã lọc
  totalCount = 0;
  onlineCount = 0;
  offlineCount = 0;

  isLoading = false;
  searchText = '';
  statusFilter: StatusFilterKey = 'ALL';

  // Biểu thức lọc gắn vào DataGrid; null nghĩa là hiển thị toàn bộ
  filterValue: unknown[] | null = null;

  ngOnInit(): void {
    this._loadDevices();
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  onRefresh(): void {
    this._loadDevices();
  }

  onSearchChanged(text: string): void {
    this.searchText = text ?? '';
    this._refreshFilter();
  }

  onStatusChanged(status: StatusFilterKey): void {
    this.statusFilter = status;
    this._refreshFilter();
  }

  /** Tải toàn bộ máy một lần. Lỗi đã do ApiInterceptor báo toast; ở đây chỉ đưa grid về trạng thái rỗng. */
  private _loadDevices(): void {
    this.isLoading = true;
    this._ocsService
      .getDevices()
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (result) => {
          this.devices = result.devices ?? [];
          this.totalCount = result.total ?? 0;
          this.onlineCount = result.online_count ?? 0;
          this.offlineCount = result.offline_count ?? 0;
          this.isLoading = false;
        },
        error: () => {
          // Giữ grid dùng được (rỗng) thay vì để dữ liệu cũ gây hiểu nhầm
          this.devices = [];
          this.totalCount = 0;
          this.onlineCount = 0;
          this.offlineCount = 0;
          this.isLoading = false;
        }
      });
  }

  /** Dựng biểu thức lọc từ tên (contains) và trạng thái, nối bằng 'and'. Trả về null khi không có điều kiện. */
  private _refreshFilter(): void {
    const conditions: unknown[][] = [];
    const name = this.searchText.trim();
    if (name) {
      conditions.push(['name', 'contains', name]);
    }
    const statusCondition = STATUS_CONDITIONS[this.statusFilter];
    if (statusCondition) {
      conditions.push(statusCondition);
    }

    if (conditions.length === 0) {
      this.filterValue = null;
    } else if (conditions.length === 1) {
      this.filterValue = conditions[0];
    } else {
      // Ví dụ: [cond1, 'and', cond2]
      this.filterValue = conditions.flatMap((cond, index) =>
        index === 0 ? [cond] : ['and', cond]
      );
    }
  }
}
