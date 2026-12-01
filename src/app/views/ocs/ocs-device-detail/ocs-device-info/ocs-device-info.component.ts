import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges
} from '@angular/core';
import { OcsDeviceInfo } from '@/core/models/ocs/ocs-device-info';
import { OcsInfoSection, buildOcsInfoSections } from './ocs-device-info.mapper';

/**
 * Khối thông tin máy (presentational): nhận dữ liệu qua @Input, không gọi API.
 * Việc ánh xạ response `device_info` sang các nhóm hiển thị nằm ở ocs-device-info.mapper.ts.
 */
@Component({
  selector: 'app-ocs-device-info',
  templateUrl: './ocs-device-info.component.html',
  styleUrls: ['./ocs-device-info.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OcsDeviceInfoComponent implements OnChanges {
  @Input() device: OcsDeviceInfo | null = null;

  /** Các nhóm đã tính sẵn, tính lại mỗi khi device đổi (template không gọi hàm). */
  sections: OcsInfoSection[] = [];

  ngOnChanges(): void {
    this.sections = buildOcsInfoSections(this.device);
  }
}
