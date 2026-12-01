import {
  Component,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';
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
import { OcsCommand } from '@/core/models/ocs/ocs-command';
import { OcsCommandList } from '@/core/models/ocs/ocs-command-list';
import { OcsService } from '@/core/services/ocs/ocs.service';

/** Giá trị "Tất cả máy": chuỗi rỗng vì tên máy không bao giờ rỗng, và DevExtreme so khớp value bằng === nên tránh null. */
const ALL_DEVICES_VALUE = '';

/** Một lựa chọn trong dropdown lọc máy; isAll để template hiển thị nhãn i18n thay vì tên máy. */
interface DeviceFilterOption {
  value: string;
  isAll: boolean;
}

/**
 * Màn hình lịch sử lệnh OCS.
 * Nguồn sự thật cho bộ lọc là query param ?device=: đổi dropdown chỉ cập nhật URL,
 * việc tải lại dữ liệu chạy từ luồng queryParamMap nên nút Back/Forward cũng hoạt động.
 */
@Component({
  selector: 'app-ocs-command-list',
  templateUrl: './ocs-command-list.component.html'
})
export class OcsCommandListComponent implements OnInit, OnDestroy {
  private readonly _ocs = inject(OcsService);
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _translate = inject(TranslateService);

  private readonly _destroy$ = new Subject<void>();

  // Mỗi lần phát giá trị là một lần tải lệnh; switchMap hủy request cũ để kết quả trễ không ghi đè bộ lọc mới
  private readonly _load$ = new Subject<string>();

  commands: OcsCommand[] = [];
  total = 0;
  isLoading = false;
  // Phân trang client: dùng để tính STT đúng khi chuyển trang
  pageIndex = 0;
  pageSize = 25;
  selectedDevice: string = ALL_DEVICES_VALUE;
  deviceOptions: DeviceFilterOption[] = [{ value: ALL_DEVICES_VALUE, isAll: true }];

  ngOnInit(): void {
    this._listenLoadRequests();
    this._loadDeviceOptions();

    // Đọc ?device= mỗi lần đổi; distinctUntilChanged tránh tải lại khi chỉ có param khác thay đổi
    this._route.queryParamMap
      .pipe(
        map((params) => params.get('device') ?? ALL_DEVICES_VALUE),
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

  /**
   * Nhãn hiển thị cho dropdown (truyền vào [displayExpr]); dịch tại thời điểm hiển thị
   * nên đổi ngôn ngữ vẫn đúng ở lần render kế tiếp. Arrow function để giữ đúng `this`.
   */
  readonly getDeviceOptionLabel = (option: DeviceFilterOption): string =>
    option.isAll
      ? this._translate.instant('OCS.COMMANDS.ALL_DEVICES')
      : option.value;

  /** Người dùng chọn máy khác: chỉ đổi URL (replaceUrl để không tạo thêm mục lịch sử trình duyệt). */
  onDeviceFilterChange(device: string): void {
    if (device === this.selectedDevice) {
      return;
    }
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { device: device || null },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  onRefresh(): void {
    this._load$.next(this.selectedDevice);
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
        this.total = result?.total ?? 0;
        this.isLoading = false;
      });
  }

  /** Lấy danh sách máy cho dropdown; lỗi để interceptor xử lý, dropdown chỉ còn "Tất cả máy". */
  private _loadDeviceOptions(): void {
    this._ocs
      .getDevices()
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (result) => {
          const deviceOptions = result.devices
            .map((device) => device.name)
            .sort((a, b) => a.localeCompare(b))
            .map((name): DeviceFilterOption => ({ value: name, isAll: false }));
          this.deviceOptions = [
            { value: ALL_DEVICES_VALUE, isAll: true },
            ...deviceOptions
          ];
        },
        error: () => {
          // Giữ nguyên dropdown chỉ có "Tất cả máy"; không chặn việc xem lịch sử lệnh
        }
      });
  }
}
