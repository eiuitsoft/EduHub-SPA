import { Directive, HostListener, Input } from '@angular/core';
import { Router } from '@angular/router';

/** Route mặc định khi không xác định được route danh sách hoặc mở từ link ngoài */
const DEFAULT_BACK_ROUTE = '/ocs/devices';

@Directive({
  selector: '[appBackToList]'
})
export class BackToListDirective {
  /** Route danh sách cần quay về (ví dụ '/ocs/devices'); để trống thì suy ra từ lịch sử trình duyệt */
  @Input('appBackToList') listRoute: string | null = null;

  constructor(private router: Router) {}

  @HostListener('click')
  onClick(): void {
    // 1. Nếu có chỉ định tường minh listRoute → Ưu tiên điều hướng chính xác về danh sách đó
    if (this.listRoute) {
      this.router.navigateByUrl(this.listRoute);
      return;
    }

    // 2. Kiểm tra xem người dùng có thực sự đến từ một trang nội bộ trước đó hay không (tránh tab mới từ link ngoài)
    // document.referrer chứa URL của trang trước. Nếu cùng origin thì an toàn để back.
    const isInternalNavigation =
      document.referrer && document.referrer.includes(window.location.origin);

    if (isInternalNavigation && window.history.length > 2) {
      window.history.back();
      return;
    }

    // 3. Fallback an toàn: Mở từ link ngoài hoặc không rõ nguồn gốc → Về danh sách mặc định
    this.router.navigateByUrl(DEFAULT_BACK_ROUTE);
  }
}
