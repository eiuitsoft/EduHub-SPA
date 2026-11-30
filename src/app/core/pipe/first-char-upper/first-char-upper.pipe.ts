import { Pipe, PipeTransform } from '@angular/core';
import { getFirstCharUpper } from '@/core/utils/helper';

@Pipe({
  name: 'firstCharUpper'
})
export class FirstCharUpperPipe implements PipeTransform {
  transform(value: string | null | undefined, fallback = 'U'): string {
    return getFirstCharUpper(value, fallback);
  }
}
