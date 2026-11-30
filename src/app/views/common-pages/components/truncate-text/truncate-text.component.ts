import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-truncate-text',
  templateUrl: './truncate-text.component.html',
  styleUrls: ['./truncate-text.component.css']
})
export class TruncateTextComponent implements OnInit {
  @Input() text: string | null = null; //Nội dung
  @Input() limit: number | null = null; //Giới hạn ký tự
  @Input() completeWords: boolean = false; //cắt bớt từ hoàn chỉnh gần nhất, thay vì ký tự
  @Input() ellipsis: string = '...'; //từ nối thêm phía sau khi cắt chữ
  @Input() showLinkMore: boolean = false; //có hiển thị nút xem thêm không

  isPopupVisible: boolean = false; //Show popup
  isShowLinkMore: boolean = false;

  constructor() {}

  ngOnInit() {}

  truncate(
    value: string,
    limit = 25,
    completeWords = false,
    ellipsis = '...'
  ): any {
    if (value?.length > limit) {
      if (completeWords) {
        limit = value.substr(0, limit).lastIndexOf(' ');
      }

      this.isShowLinkMore = true;

      return value.substr(0, limit) + ellipsis;
    } else {
      this.isShowLinkMore = false;
      return value;
    }
  }
}
