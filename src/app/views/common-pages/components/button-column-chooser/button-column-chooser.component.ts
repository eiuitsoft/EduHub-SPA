import { GridColumnService } from '@/core/services/grid-column/grid-column.service';
import { Component, Input } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'app-button-column-chooser',
  templateUrl: './button-column-chooser.component.html',
  styleUrls: ['./button-column-chooser.component.scss']
})
export class ButtonColumnChooserComponent {
  @Input() buttonClass = '';
  @Input() dataGrid: DxDataGridComponent | null = null;

  constructor(private readonly _gridColumnService: GridColumnService) {}

  openColumnChooser(): void {
    if (this.dataGrid?.instance) {
      this._gridColumnService.configureColumnChooser(this.dataGrid.instance);
      this.dataGrid.instance.showColumnChooser();
    }
  }
}
