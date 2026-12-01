import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OcsDevice } from '@/core/models/ocs/ocs-device';
import { OcsService } from '@/core/services/ocs/ocs.service';

/**
 * Màn hình danh sách máy OCS.
 * Toàn bộ dữ liệu được tải một lần từ OcsService; tìm kiếm/lọc dùng filter row và header filter
 * của DataGrid, sắp xếp và phân trang đều chạy trên client. Không polling: chỉ tải lại khi bấm Làm mới.
 */
@Component({
  selector: 'app-ocs-device-list',
  templateUrl: './ocs-device-list.component.html'
})
export class OcsDeviceListComponent implements OnInit, OnDestroy {
  private readonly _ocsService = inject(OcsService);

  // Hủy mọi subscription khi rời màn hình (EIU-FE-COMP-02)
  private readonly _destroy$ = new Subject<void>();

  devices: OcsDevice[] = [];

  // Số liệu lấy từ phản hồi API, không tự đếm lại từ danh sách đã lọc
  totalCount = 0;
  onlineCount = 0;
  offlineCount = 0;

  isLoading = false;
  // Phân trang client: dùng để tính STT đúng khi chuyển trang
  pageIndex = 0;
  pageSize = 25;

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
}
