import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-button-refresh',
  templateUrl: './button-refresh.component.html',
  styleUrls: ['./button-refresh.component.css']
})
export class ButtonRefreshComponent {
  @Input() buttonClass: string = '';
  @Output() refresh = new EventEmitter<void>();

  onRefreshClick() {
    this.refresh.emit();
  }
}
