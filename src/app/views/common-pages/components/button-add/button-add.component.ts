import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-button-add',
  templateUrl: './button-add.component.html',
  styleUrls: ['./button-add.component.css']
})
export class ButtonAddComponent  {
  @Input() buttonClass: string = '';
  @Output() add = new EventEmitter<void>();
  constructor() { }

  onAddClick() {
    this.add.emit();
  }
}
