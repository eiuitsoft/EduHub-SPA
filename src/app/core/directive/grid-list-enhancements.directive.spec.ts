import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular';
import { Subject } from 'rxjs';
import { GridColumnService } from '@/core/services/grid-column/grid-column.service';
import { GridListEnhancementsDirective } from './grid-list-enhancements.directive';

@Component({
  template: `
    <dx-data-grid
      id="test-grid-id"
      appGridListEnhancements
      [preserveToolbar]="preserveToolbar"
      [storageKey]="storageKey"
      [enableStateStoring]="enableStateStoring"
      [keyExpr]="keyExpr"
    >
    </dx-data-grid>
  `
})
class TestHostComponent {
  preserveToolbar = false;
  storageKey?: string;
  enableStateStoring = true;
  keyExpr?: string;
}

@Component({
  template: `
    <dx-data-grid appGridListEnhancements [keyExpr]="keyExpr">
    </dx-data-grid>
  `
})
class TestHostNoIdComponent {
  keyExpr?: string;
}

describe('GridListEnhancementsDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;
  let gridDebugEl: DebugElement;
  let directiveInstance: GridListEnhancementsDirective;
  let dataGridComponent: DxDataGridComponent;

  let mockGridColumnService: jasmine.SpyObj<GridColumnService>;
  let mockTranslateService: {
    instant: jasmine.Spy;
    currentLang: string;
    onLangChange: Subject<any>;
  };
  let mockRouter: {
    url: string;
  };

  const dummyStateConfig = {
    enabled: true,
    type: 'custom' as const,
    storageKey: 'EDUHUB_GRID_test_key'
  };

  beforeEach(async () => {
    mockGridColumnService = jasmine.createSpyObj<GridColumnService>(
      'GridColumnService',
      [
        'configureColumnChooser',
        'hideColumnChooserToolbarButton',
        'getColumnChooserTitle',
        'saveColumnVisibility',
        'loadColumnVisibility',
        'getStateStoringConfig'
      ]
    );
    mockGridColumnService.getColumnChooserTitle.and.returnValue('Chọn cột');
    mockGridColumnService.loadColumnVisibility.and.returnValue({
      formCode: true,
      formName: false
    });
    mockGridColumnService.getStateStoringConfig.and.returnValue(
      dummyStateConfig as any
    );

    mockTranslateService = {
      instant: jasmine.createSpy('instant').and.callFake((key: string) => key),
      currentLang: 'vi',
      onLangChange: new Subject<any>()
    };

    mockRouter = {
      url: '/task/pending-requests?type=all'
    };

    await TestBed.configureTestingModule({
      imports: [DxDataGridModule],
      declarations: [
        TestHostComponent,
        TestHostNoIdComponent,
        GridListEnhancementsDirective
      ],
      providers: [
        { provide: GridColumnService, useValue: mockGridColumnService },
        { provide: TranslateService, useValue: mockTranslateService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    gridDebugEl = fixture.debugElement.query(
      By.directive(GridListEnhancementsDirective)
    );
    directiveInstance = gridDebugEl.injector.get(GridListEnhancementsDirective);
    dataGridComponent = gridDebugEl.injector.get(DxDataGridComponent);
  });

  /** Thay instance của grid bằng giả lập; lưu instance thật để afterEach khôi phục cho phần dọn dẹp component. */
  let realGridInstance: unknown;
  let isInstanceOverridden = false;
  function overrideGridInstance(fake: unknown): void {
    if (!isInstanceOverridden) {
      realGridInstance = dataGridComponent.instance;
      isInstanceOverridden = true;
    }
    (dataGridComponent as any).instance = fake;
  }

  afterEach(() => {
    if (isInstanceOverridden) {
      (dataGridComponent as any).instance = realGridInstance;
      isInstanceOverridden = false;
    }
    mockTranslateService.onLangChange.complete();
  });

  it('should create directive instance and host component', () => {
    expect(directiveInstance).toBeTruthy();
    expect(hostComponent).toBeTruthy();
  });

  describe('CSS class host bindings', () => {
    it('should assign gridWithColumnChooserClass by default', () => {
      fixture.detectChanges();

      expect(directiveInstance.gridWithColumnChooserClass).toBe(true);
      expect(
        gridDebugEl.nativeElement.classList.contains(
          'grid-with-column-chooser'
        )
      ).toBe(true);
    });

    it('should assign gridWithToolbarClass when preserveToolbar is true and remove when false', () => {
      hostComponent.preserveToolbar = false;
      fixture.detectChanges();

      expect(directiveInstance.gridWithToolbarClass).toBe(false);
      expect(
        gridDebugEl.nativeElement.classList.contains('grid-with-toolbar')
      ).toBe(false);

      hostComponent.preserveToolbar = true;
      fixture.detectChanges();

      expect(directiveInstance.gridWithToolbarClass).toBe(true);
      expect(
        gridDebugEl.nativeElement.classList.contains('grid-with-toolbar')
      ).toBe(true);
    });
  });

  describe('Column Visibility Persistence', () => {
    it('should restore column visibility on initialized', () => {
      fixture.detectChanges();

      const mockGridInstance = {
        beginUpdate: jasmine.createSpy('beginUpdate'),
        endUpdate: jasmine.createSpy('endUpdate'),
        columnOption: jasmine.createSpy('columnOption'),
        columnCount: jasmine.createSpy('columnCount').and.returnValue(2)
      };

      dataGridComponent.onInitialized.emit({
        component: mockGridInstance
      } as any);

      expect(mockGridColumnService.loadColumnVisibility).toHaveBeenCalledWith(
        'grid_state_id_test-grid-id'
      );
      expect(mockGridInstance.columnOption).toHaveBeenCalledWith(
        'formCode',
        'visible',
        true
      );
      expect(mockGridInstance.columnOption).toHaveBeenCalledWith(
        'formName',
        'visible',
        false
      );
    });

    it('should save column visibility on optionChanged when a column visible property changes', () => {
      fixture.detectChanges();

      const fakeColumns = [
        { dataField: 'formCode', visible: true },
        { dataField: 'formName', visible: false }
      ];

      // Giả lập hai hàm đọc cột trên instance thật để không phá vòng đời của dx-data-grid
      spyOn(dataGridComponent.instance, 'columnCount').and.returnValue(2);
      spyOn(dataGridComponent.instance, 'columnOption').and.callFake(
        ((idx: number) => fakeColumns[idx]) as any
      );

      dataGridComponent.onOptionChanged.emit({
        name: 'columns',
        component: dataGridComponent.instance,
        fullName: 'columns[1].visible',
        value: false
      } as any);

      expect(mockGridColumnService.saveColumnVisibility).toHaveBeenCalledWith(
        'grid_state_id_test-grid-id',
        { formCode: true, formName: false }
      );
    });

    it('should not restore when enableStateStoring is false', () => {
      hostComponent.enableStateStoring = false;
      fixture.detectChanges();

      const mockGridInstance = {
        beginUpdate: jasmine.createSpy('beginUpdate'),
        endUpdate: jasmine.createSpy('endUpdate'),
        columnOption: jasmine.createSpy('columnOption'),
        columnCount: jasmine.createSpy('columnCount').and.returnValue(2)
      };

      dataGridComponent.onInitialized.emit({
        component: mockGridInstance
      } as any);

      expect(mockGridColumnService.loadColumnVisibility).not.toHaveBeenCalled();
    });
  });

  describe('Key resolution for column visibility persistence', () => {
    it('should use element id if no storageKey is given', () => {
      hostComponent.enableStateStoring = true;
      hostComponent.storageKey = undefined;
      fixture.detectChanges();

      const mockGridInstance = {
        beginUpdate: jasmine.createSpy('beginUpdate'),
        endUpdate: jasmine.createSpy('endUpdate'),
        columnOption: jasmine.createSpy('columnOption'),
        columnCount: jasmine.createSpy('columnCount').and.returnValue(2)
      };
      dataGridComponent.onInitialized.emit({
        component: mockGridInstance
      } as any);

      expect(mockGridColumnService.loadColumnVisibility).toHaveBeenCalledWith(
        'grid_state_id_test-grid-id'
      );
    });

    it('should use custom storageKey when provided over element id', () => {
      hostComponent.storageKey = 'custom_storage_key';
      fixture.detectChanges();

      const mockGridInstance = {
        beginUpdate: jasmine.createSpy('beginUpdate'),
        endUpdate: jasmine.createSpy('endUpdate'),
        columnOption: jasmine.createSpy('columnOption'),
        columnCount: jasmine.createSpy('columnCount').and.returnValue(2)
      };
      dataGridComponent.onInitialized.emit({
        component: mockGridInstance
      } as any);

      expect(mockGridColumnService.loadColumnVisibility).toHaveBeenCalledWith(
        'grid_state_custom_storage_key'
      );
    });

    it('should trim custom storageKey when provided with whitespace', () => {
      hostComponent.storageKey = '   spaced_storage_key   ';
      fixture.detectChanges();

      const mockGridInstance = {
        beginUpdate: jasmine.createSpy('beginUpdate'),
        endUpdate: jasmine.createSpy('endUpdate'),
        columnOption: jasmine.createSpy('columnOption'),
        columnCount: jasmine.createSpy('columnCount').and.returnValue(2)
      };
      dataGridComponent.onInitialized.emit({
        component: mockGridInstance
      } as any);

      expect(mockGridColumnService.loadColumnVisibility).toHaveBeenCalledWith(
        'grid_state_spaced_storage_key'
      );
    });

    it('should fallback to router url and keyExpr when no storageKey and no element id', () => {
      const noIdFixture = TestBed.createComponent(TestHostNoIdComponent);
      noIdFixture.componentInstance.keyExpr = 'id';
      noIdFixture.detectChanges();

      const mockGridInstance = {
        beginUpdate: jasmine.createSpy('beginUpdate'),
        endUpdate: jasmine.createSpy('endUpdate'),
        columnOption: jasmine.createSpy('columnOption'),
        columnCount: jasmine.createSpy('columnCount').and.returnValue(2)
      };
      const grid = noIdFixture.debugElement.query(
        By.directive(GridListEnhancementsDirective)
      ).injector.get(DxDataGridComponent);

      grid.onInitialized.emit({
        component: mockGridInstance
      } as any);

      expect(mockGridColumnService.loadColumnVisibility).toHaveBeenCalledWith(
        'grid_state_route_task_pending-requests_id'
      );
    });
  });


  describe('Column chooser and toolbar subscriptions', () => {
    it('should call configureColumnChooser on grid onInitialized event', () => {
      fixture.detectChanges();

      const mockComponentInstance = { option: jasmine.createSpy('option') };
      dataGridComponent.onInitialized.emit({
        component: mockComponentInstance
      } as any);

      expect(
        mockGridColumnService.configureColumnChooser
      ).toHaveBeenCalledWith(mockComponentInstance as any);
    });

    it('should call configureColumnChooser on language change if grid instance exists', () => {
      fixture.detectChanges();

      // Dùng instance thật của grid, chỉ đo lời gọi do đổi ngôn ngữ
      mockGridColumnService.configureColumnChooser.calls.reset();

      mockTranslateService.onLangChange.next({ lang: 'en', translations: {} });

      expect(
        mockGridColumnService.configureColumnChooser
      ).toHaveBeenCalledWith(dataGridComponent.instance);
    });

    it('should not call configureColumnChooser on language change if grid instance is null/undefined', () => {
      fixture.detectChanges();
      // Grid thật đã gọi configureColumnChooser lúc khởi tạo; chỉ đo lời gọi do đổi ngôn ngữ
      mockGridColumnService.configureColumnChooser.calls.reset();

      overrideGridInstance(undefined);

      mockTranslateService.onLangChange.next({ lang: 'en', translations: {} });

      expect(
        mockGridColumnService.configureColumnChooser
      ).not.toHaveBeenCalled();
    });

    it('should call hideColumnChooserToolbarButton on grid onToolbarPreparing event', () => {
      fixture.detectChanges();

      const toolbarOptions = {
        items: [{ name: 'columnChooserButton', visible: true }]
      };
      dataGridComponent.onToolbarPreparing.emit({
        toolbarOptions
      } as any);

      expect(
        mockGridColumnService.hideColumnChooserToolbarButton
      ).toHaveBeenCalledWith(toolbarOptions);
    });

    it('should unsubscribe all subscriptions on ngOnDestroy', () => {
      fixture.detectChanges();
      mockGridColumnService.configureColumnChooser.calls.reset();

      directiveInstance.ngOnDestroy();

      mockTranslateService.onLangChange.next({ lang: 'en', translations: {} });

      // After destroy, onLangChange subscription should not invoke configureColumnChooser
      expect(
        mockGridColumnService.configureColumnChooser
      ).not.toHaveBeenCalled();
    });
  });
});
