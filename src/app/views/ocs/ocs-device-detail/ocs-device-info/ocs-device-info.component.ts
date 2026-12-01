import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges
} from '@angular/core';
import { format, isValid, parse } from 'date-fns';
import { OcsDeviceInfo } from '@/core/models/ocs/ocs-device-info';

/** API trả thời gian dạng "YYYY-MM-DD HH:mm:ss"; hiển thị cùng định dạng với các grid. */
const OCS_API_DATE_FORMAT = 'yyyy-MM-dd HH:mm:ss';
const OCS_DISPLAY_DATE_FORMAT = 'dd/MM/yyyy HH:mm:ss';

/** Đổi chuỗi thời gian của API sang dd/MM/yyyy HH:mm:ss; không parse được thì giữ nguyên để không mất dữ liệu. */
function formatOcsDate(value: string | null | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const parsed = parse(value, OCS_API_DATE_FORMAT, new Date());
  return isValid(parsed) ? format(parsed, OCS_DISPLAY_DATE_FORMAT) : value;
}

/** Một dòng đã sẵn sàng hiển thị: khóa nhãn i18n và giá trị dạng chuỗi. */
interface OcsDeviceInfoRow {
  labelKey: string;
  value: string;
  /** true khi value là khóa i18n (ví dụ trạng thái ONLINE/OFFLINE). */
  isTranslationKey: boolean;
}

/** Khai báo một trường hiển thị; thêm trường mới chỉ cần thêm một dòng ở đây. */
interface OcsDeviceInfoField {
  labelKey: string;
  read: (device: OcsDeviceInfo) => unknown;
  isTranslationKey?: boolean;
}

/**
 * Chỉ liệt kê các trường đã có trên OcsDevice (đã xác minh).
 * Không thêm trường ngoài model (disk, NIC...) cho tới khi có response thật.
 */
const INFO_FIELDS: readonly OcsDeviceInfoField[] = [
  { labelKey: 'COMMONS.NAME', read: (d) => d.name },
  {
    labelKey: 'COMMONS.STATUS',
    read: (d) =>
      d.is_online === undefined || d.is_online === null
        ? undefined
        : d.is_online
        ? 'OCS.STATUS.ONLINE'
        : 'OCS.STATUS.OFFLINE',
    isTranslationKey: true
  },
  { labelKey: 'OCS.DETAIL.LAST_SEEN', read: (d) => formatOcsDate(d.last_seen) },
  { labelKey: 'OCS.DETAIL.IP_ADDRESS', read: (d) => d.ip_address },
  { labelKey: 'OCS.DETAIL.MAC_ADDRESS', read: (d) => d.mac_address },
  { labelKey: 'OCS.DETAIL.OS_NAME', read: (d) => d.os?.name },
  { labelKey: 'OCS.DETAIL.OS_VERSION', read: (d) => d.os?.version },
  { labelKey: 'OCS.DETAIL.OS_ARCH', read: (d) => d.os?.arch },
  { labelKey: 'OCS.DETAIL.MANUFACTURER', read: (d) => d.hardware?.manufacturer },
  { labelKey: 'OCS.DETAIL.MODEL', read: (d) => d.hardware?.model },
  { labelKey: 'OCS.DETAIL.SERIAL_NUMBER', read: (d) => d.hardware?.serial_number },
  { labelKey: 'OCS.DETAIL.BIOS_VERSION', read: (d) => d.hardware?.bios_version },
  { labelKey: 'OCS.DETAIL.ASSET_TAG', read: (d) => d.hardware?.asset_tag },
  { labelKey: 'OCS.DETAIL.CPU', read: (d) => d.hardware?.cpu },
  { labelKey: 'OCS.DETAIL.CPU_CORES', read: (d) => d.hardware?.cpu_cores },
  { labelKey: 'OCS.DETAIL.MEMORY_GB', read: (d) => d.hardware?.memory_gb },
  { labelKey: 'OCS.DETAIL.USER_ID', read: (d) => d.user?.user_id },
  { labelKey: 'OCS.DETAIL.WORKGROUP', read: (d) => d.user?.workgroup },
  { labelKey: 'OCS.DETAIL.DOMAIN', read: (d) => d.user?.domain },
  { labelKey: 'OCS.DETAIL.LAST_INVENTORY', read: (d) => formatOcsDate(d.last_inventory) },
  { labelKey: 'OCS.DETAIL.AGENT_VERSION', read: (d) => d.agent_version }
];

/**
 * Khối thông tin máy (presentational): nhận dữ liệu qua @Input, không gọi API.
 * Trường null/undefined/rỗng bị ẩn vì API chi tiết chưa trả đủ mọi trường.
 */
@Component({
  selector: 'app-ocs-device-info',
  templateUrl: './ocs-device-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OcsDeviceInfoComponent implements OnChanges {
  @Input() device: OcsDeviceInfo | null = null;

  /** Danh sách dòng đã lọc, tính lại mỗi khi device đổi (template không gọi hàm). */
  rows: OcsDeviceInfoRow[] = [];

  ngOnChanges(): void {
    this.rows = this._buildRows(this.device);
  }

  /** Time O(F), F = số trường cố định; Space O(F). */
  private _buildRows(device: OcsDeviceInfo | null): OcsDeviceInfoRow[] {
    if (!device) {
      return [];
    }

    return INFO_FIELDS.flatMap((field) => {
      const value = field.read(device);
      // Ẩn trường thiếu hoặc rỗng để không hiện dòng trống
      if (value === null || value === undefined || value === '') {
        return [];
      }
      return [
        {
          labelKey: field.labelKey,
          value: String(value),
          isTranslationKey: field.isTranslationKey === true
        }
      ];
    });
  }
}
