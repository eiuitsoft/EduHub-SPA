import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-box',
  templateUrl: './empty-box.component.html',
  styleUrls: ['./empty-box.component.css']
})
export class EmptyBoxComponent {
  @Input() message: string | null = null;
}
