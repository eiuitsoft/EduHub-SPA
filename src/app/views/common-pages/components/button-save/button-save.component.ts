import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-button-save',
  templateUrl: './button-save.component.html',
  styleUrls: ['./button-save.component.css']
})
export class ButtonSaveComponent {
  @Input() buttonClass: string = '';
  @Output() save = new EventEmitter<void>();

  onSave() {
    this.save.emit();
  }
}
