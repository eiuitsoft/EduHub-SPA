import {
  GRID_COLUMN_CHOOSER_CONFIG,
  GRID_STATE_STORING_CONFIG
} from '@/core/constants/grid-column.const';
import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import dxDataGrid, { Properties } from 'devextreme/ui/data_grid';

export interface GridSavedColumnState {
  dataField?: string;
  name?: string;
  type?: string;
  visible?: boolean;
  visibleIndex?: number;
  width?: number | string;
}

export interface GridSavedState {
  columns?: GridSavedColumnState[];
}

@Injectable({
  providedIn: 'root'
})
export class GridColumnService {
  private readonly _translateService = inject(TranslateService);

  readonly columnChooserConfig = GRID_COLUMN_CHOOSER_CONFIG;
  readonly stateStoringConfig = GRID_STATE_STORING_CONFIG;

  getColumnChooserTitle(): string {
    return this._translateService.instant('COMMONS.SELECT_COLUMNS');
  }

  configureColumnChooser(component: dxDataGrid): void {
    component.option('columnChooser', {
      ...this.columnChooserConfig,
      title: this.getColumnChooserTitle()
    });
  }

  hideColumnChooserToolbarButton(toolbarOptions: {
    items?: Array<{ name?: string; visible?: boolean }>;
  }): void {
    const columnChooserButton = toolbarOptions.items?.find(
      (item) => item.name === 'columnChooserButton'
    );

    if (columnChooserButton) {
      columnChooserButton.visible = false;
    }
  }

  getStorageFullKey(storageKey: string): string {
    return `${this.stateStoringConfig.storagePrefix}${storageKey}`;
  }

  getStateStoringConfig(storageKey: string): Properties['stateStoring'] {
    const fullKey = this.getStorageFullKey(storageKey);

    return {
      enabled: true,
      type: 'custom',
      storageKey: fullKey,
      savingTimeout: this.stateStoringConfig.savingTimeout,
      ignoreColumnOptionNames: [],
      customLoad: () => {
        try {
          const raw = localStorage.getItem(fullKey);
          return raw ? JSON.parse(raw) : null;
        } catch (error) {
          console.warn(
            `[GridColumnService] Error loading grid state for key "${fullKey}":`,
            error
          );
          return null;
        }
      },
      customSave: (gridState: GridSavedState) => {
        try {
          if (!gridState?.columns) return;

          const stateToSave: GridSavedState = {
            columns: gridState.columns.map((col) => ({
              dataField: col.dataField,
              name: col.name,
              type: col.type,
              visible: col.visible,
              visibleIndex: col.visibleIndex,
              width: col.width
            }))
          };

          localStorage.setItem(fullKey, JSON.stringify(stateToSave));
        } catch (error) {
          console.warn(
            `[GridColumnService] Error saving grid state for key "${fullKey}":`,
            error
          );
        }
      }
    } as Properties['stateStoring'];
  }

  saveColumnVisibility(
    storageKey: string,
    visibilityMap: Record<string, boolean>
  ): void {
    const fullKey = this.getStorageFullKey(storageKey);
    try {
      localStorage.setItem(fullKey, JSON.stringify(visibilityMap));
    } catch (error) {
      console.warn(
        `[GridColumnService] Error saving column visibility for "${fullKey}":`,
        error
      );
    }
  }

  loadColumnVisibility(storageKey: string): Record<string, boolean> | null {
    const fullKey = this.getStorageFullKey(storageKey);

    try {
      const raw = localStorage.getItem(fullKey);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.warn(
        `[GridColumnService] Error loading column visibility for "${fullKey}":`,
        error
      );
      return null;
    }
  }

  configureStateStoring(component: dxDataGrid, storageKey: string): void {
    component.option('stateStoring', this.getStateStoringConfig(storageKey));
  }

  clearGridState(storageKey: string): void {
    const fullKey = this.getStorageFullKey(storageKey);
    try {
      localStorage.removeItem(fullKey);
    } catch (error) {
      console.warn(
        `[GridColumnService] Error removing grid state for key "${fullKey}":`,
        error
      );
    }
  }
}
