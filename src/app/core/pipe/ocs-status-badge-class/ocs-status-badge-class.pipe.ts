import { Pipe, PipeTransform } from '@angular/core';
import {
  OCS_STATUS_BADGE_DEFAULT_CLASS,
  OcsStatusBadgeClassMap
} from '@/core/constants/ocs-status.const';

/** Đổi giá trị trạng thái OCS (boolean is_online hoặc chuỗi trạng thái lệnh) thành lớp badge. */
@Pipe({
  name: 'ocsStatusBadgeClass'
})
export class OcsStatusBadgeClassPipe implements PipeTransform {
  transform(value: boolean | string | null | undefined): string {
    return OcsStatusBadgeClassMap[String(value)] ?? OCS_STATUS_BADGE_DEFAULT_CLASS;
  }
}
