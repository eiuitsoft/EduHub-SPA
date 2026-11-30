import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-button-delete',
  templateUrl: './button-delete.component.html',
  styleUrls: ['./button-delete.component.css']
})
export class ButtonDeleteComponent {
  @Input() buttonClass: string = '';
  @Output() delete = new EventEmitter<void>();

  onDelete() {
    this.delete.emit();
  }
}
