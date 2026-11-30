import { Pipe, PipeTransform } from '@angular/core';
import { getAvatarInitials } from '@/core/utils/helper';

/** Pure pipe: chỉ tính lại khi `fullName` đổi — tránh gọi hàm mỗi vòng change detection. */
@Pipe({
  name: 'avatarInitials'
})
export class AvatarInitialsPipe implements PipeTransform {
  transform(fullName: string | null | undefined): string {
    return getAvatarInitials(fullName ?? 'NULL');
  }
}
