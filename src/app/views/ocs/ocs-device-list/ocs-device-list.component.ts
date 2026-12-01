import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  OcsDeviceStatusList,
  OcsStatusItem
} from '@/core/constants/ocs-status.const';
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
  private readonly _translateService = inject(TranslateService);

  // Hủy mọi subscription khi rời màn hình (EIU-FE-COMP-02)
  private readonly _destroy$ = new Subject<void>();

  devices: OcsDevice[] = [];
  isLoading = false;

  /** Nguồn lookup cho cột trạng thái, tên đã dịch để bộ lọc hiển thị chữ thay vì true/false. */
  deviceStatusDataSource: OcsStatusItem[] = [...OcsDeviceStatusList];

  ngOnInit(): void {
    this._translateDeviceStatuses();
    // Đổi ngôn ngữ thì dịch lại nguồn lookup
    this._translateService.onLangChange
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => this._translateDeviceStatuses());
    this._loadDevices();
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  onRefresh(): void {
    this._loadDevices();
  }

  private _translateDeviceStatuses(): void {
    this.deviceStatusDataSource = OcsDeviceStatusList.map((item) => ({
      ...item,
      name: this._translateService.instant(item.name)
    }));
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
          this.isLoading = false;
        },
        error: () => {
          // Giữ grid dùng được (rỗng) thay vì để dữ liệu cũ gây hiểu nhầm
          this.devices = [];
          this.isLoading = false;
        }
      });
  }
}
