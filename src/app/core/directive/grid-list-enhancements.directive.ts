import { GridColumnService } from '@/core/services/grid-column/grid-column.service';
import {
  Directive,
  ElementRef,
  Host,
  HostBinding,
  Input,
  OnDestroy,
  OnInit,
  Optional
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { Subscription } from 'rxjs';
import { ValueTypeConst } from '../constants/value-type.const';

@Directive({
  selector: 'dx-data-grid[appGridListEnhancements]'
})
export class GridListEnhancementsDirective implements OnInit, OnDestroy {
  @Input() preserveToolbar = false;
  @Input() storageKey?: string;
  @Input() enableStateStoring = true;

  @HostBinding('class.grid-with-column-chooser')
  readonly gridWithColumnChooserClass = true;

  @HostBinding('class.grid-with-toolbar')
  get gridWithToolbarClass(): boolean {
    return this.preserveToolbar;
  }

  private readonly _subscriptions = new Subscription();
  private _isRestoring = false;
  private _resolvedStorageKey = '';

  constructor(
    @Host() private readonly _dataGrid: DxDataGridComponent,
    private readonly _gridColumnService: GridColumnService,
    private readonly _translateService: TranslateService,
    private readonly _elementRef: ElementRef,
    @Optional() private readonly _router?: Router
  ) {}

  ngOnInit(): void {
    this._initColumnChooserConfig();
    this._initGridEvents();
  }

  ngOnDestroy(): void {
    this._subscriptions.unsubscribe();
  }

  private _initColumnChooserConfig(): void {
    if (!this._dataGrid.columnChooser) {
      this._dataGrid.columnChooser = {
        ...this._gridColumnService.columnChooserConfig,
        title: this._gridColumnService.getColumnChooserTitle()
      };
    }
  }

  private _initGridEvents(): void {
    // 1. Cấu hình Column Chooser và Khôi phục trạng thái ngay khi Grid khởi tạo instance thành công
    this._subscriptions.add(
      this._dataGrid.onInitialized.subscribe((event: { component: any }) => {
        const component = event.component;
        this._gridColumnService.configureColumnChooser(component);

        // Tính toán trước storage key để tối ưu hiệu năng
        this._resolvedStorageKey = this._resolveStorageKey();

        this._restoreColumnVisibility(component);
      })
    );

    // 2. Lắng nghe thay đổi cột người dùng tick ẩn/hiện (tránh lặp khi đang restore)
    this._subscriptions.add(
      this._dataGrid.onOptionChanged.subscribe((e: any) => {
        if (
          !this._isRestoring &&
          e.fullName &&
          typeof e.fullName === ValueTypeConst.STRING &&
          e.fullName.startsWith('columns[') &&
          e.fullName.endsWith('.visible')
        ) {
          this._saveCurrentColumnVisibility();
        }
      })
    );

    // 3. Tự động cập nhật tiêu đề Column Chooser khi đổi ngôn ngữ hệ thống
    this._subscriptions.add(
      this._translateService.onLangChange.subscribe(() => {
        if (this._dataGrid.instance) {
          this._gridColumnService.configureColumnChooser(
            this._dataGrid.instance
          );
        }
      })
    );

    // 4. Ẩn nút Column Chooser trên toolbar mặc định nếu dùng custom toolbar
    this._subscriptions.add(
      this._dataGrid.onToolbarPreparing.subscribe(
        (event: {
          toolbarOptions: {
            items?: Array<{ name?: string; visible?: boolean }>;
          };
        }) => {
          this._gridColumnService.hideColumnChooserToolbarButton(
            event.toolbarOptions
          );
        }
      )
    );
  }

  private _restoreColumnVisibility(component: any): void {
    if (!this.enableStateStoring || !component) return;

    const visibilityMap = this._gridColumnService.loadColumnVisibility(
      this._resolvedStorageKey
    );
    if (!visibilityMap || Object.keys(visibilityMap).length === 0) return;

    this._isRestoring = true;
    try {
      if (typeof component.beginUpdate === 'function') {
        component.beginUpdate();
      }

      Object.keys(visibilityMap).forEach((colKey) => {
        const isVisible = visibilityMap[colKey];
        if (typeof isVisible === ValueTypeConst.BOOLEAN) {
          component.columnOption(colKey, 'visible', isVisible);
        }
      });

      if (typeof component.endUpdate === 'function') {
        component.endUpdate();
      }
    } catch (err) {
      console.warn(
        '[GridListEnhancements] Error restoring column visibility:',
        err
      );
    } finally {
      this._isRestoring = false;
    }
  }

  private _saveCurrentColumnVisibility(): void {
    if (this._isRestoring || !this.enableStateStoring) return;
    const instance = this._dataGrid.instance;
    if (!instance || typeof instance.columnCount !== 'function') return;

    const columnCount = instance.columnCount();
    if (columnCount === 0) return;

    const visibilityMap: Record<string, boolean> = {};
    for (let i = 0; i < columnCount; i++) {
      const col = instance.columnOption(i);
      const key = col?.dataField || col?.name;
      if (key && typeof col.visible === ValueTypeConst.BOOLEAN) {
        visibilityMap[key] = col.visible;
      }
    }

    this._gridColumnService.saveColumnVisibility(
      this._resolvedStorageKey,
      visibilityMap
    );
  }

  private _resolveStorageKey(): string {
    if (this.storageKey && this.storageKey.trim() !== '') {
      return `grid_state_${this.storageKey.trim()}`;
    }

    const elementId = this._elementRef?.nativeElement?.id;
    if (elementId && elementId.trim() !== '') {
      return `grid_state_id_${elementId.trim()}`;
    }

    let path = '';
    if (typeof window !== 'undefined' && window.location?.hash) {
      const hash = window.location.hash.replace(/^#\/?/, '');
      path = hash.split('?')[0];
    }

    if (!path && this._router?.url) {
      path = this._router.url.split('?')[0].replace(/^\//, '');
    }

    const cleanPath = path ? path.replace(/[\/\\]/g, '_') : 'default_grid';
    const keyExpr =
      typeof this._dataGrid.keyExpr === ValueTypeConst.STRING
        ? `_${this._dataGrid.keyExpr}`
        : '';

    return `grid_state_route_${cleanPath}${keyExpr}`;
  }
}
