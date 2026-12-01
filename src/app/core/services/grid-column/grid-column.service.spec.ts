import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import dxDataGrid from 'devextreme/ui/data_grid';
import {
  GRID_COLUMN_CHOOSER_CONFIG,
  GRID_STATE_STORING_CONFIG
} from '@/core/constants/grid-column.const';
import { GridColumnService, GridSavedState } from './grid-column.service';

describe('GridColumnService', () => {
  let service: GridColumnService;
  let translateServiceMock: jasmine.SpyObj<TranslateService>;

  beforeEach(() => {
    translateServiceMock = jasmine.createSpyObj('TranslateService', ['instant']);
    translateServiceMock.instant.and.returnValue('Chọn cột');

    TestBed.configureTestingModule({
      providers: [
        GridColumnService,
        { provide: TranslateService, useValue: translateServiceMock }
      ]
    });

    service = TestBed.inject(GridColumnService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return correct column chooser config and title', () => {
    expect(service.columnChooserConfig).toEqual(GRID_COLUMN_CHOOSER_CONFIG);
    expect(service.getColumnChooserTitle()).toBe('Chọn cột');
    expect(translateServiceMock.instant).toHaveBeenCalledWith('COMMONS.SELECT_COLUMNS');
  });

  it('should configure column chooser on dxDataGrid instance', () => {
    const mockGrid = {
      option: jasmine.createSpy('option')
    } as unknown as dxDataGrid;

    service.configureColumnChooser(mockGrid);

    expect(mockGrid.option as jasmine.Spy).toHaveBeenCalledWith('columnChooser', {
      ...GRID_COLUMN_CHOOSER_CONFIG,
      title: 'Chọn cột'
    });
  });

  it('should hide columnChooserButton in toolbar options if present', () => {
    const toolbarOptions = {
      items: [
        { name: 'searchPanel', visible: true },
        { name: 'columnChooserButton', visible: true },
        { name: 'exportButton', visible: true }
      ]
    };

    service.hideColumnChooserToolbarButton(toolbarOptions);

    const btn = toolbarOptions.items.find((item) => item.name === 'columnChooserButton');
    expect(btn?.visible).toBe(false);
  });

  it('should generate correct storage full key with prefix', () => {
    const storageKey = 'user_list';
    const fullKey = service.getStorageFullKey(storageKey);
    expect(fullKey).toBe(`${GRID_STATE_STORING_CONFIG.storagePrefix}user_list`);
  });

  describe('State Storing', () => {
    const storageKey = 'test_grid';
    const fullKey = `${GRID_STATE_STORING_CONFIG.storagePrefix}${storageKey}`;

    it('should create valid stateStoring config', () => {
      const config = service.getStateStoringConfig(storageKey);

      expect(config).toBeDefined();
      expect(config?.enabled).toBe(true);
      expect(config?.type).toBe('custom');
      expect(config?.storageKey).toBe(fullKey);
      expect(config?.savingTimeout).toBe(GRID_STATE_STORING_CONFIG.savingTimeout);
      expect(typeof config?.customLoad).toBe('function');
      expect(typeof config?.customSave).toBe('function');
    });

    it('should save filtered columns state to localStorage on customSave', () => {
      const config = service.getStateStoringConfig(storageKey);
      const gridState = {
        pageIndex: 2,
        pageSize: 20,
        filterValue: ['name', '=', 'John'],
        columns: [
          {
            dataField: 'id',
            name: 'colId',
            visible: true,
            visibleIndex: 0,
            width: 100,
            extraProperty: 'should_not_be_saved'
          },
          {
            dataField: 'name',
            name: 'colName',
            visible: false,
            visibleIndex: 1,
            width: '200px'
          }
        ]
      };

      config?.customSave?.(gridState);

      const savedRaw = localStorage.getItem(fullKey);
      expect(savedRaw).toBeTruthy();

      const parsed: GridSavedState = JSON.parse(savedRaw!);
      expect(parsed).toEqual({
        columns: [
          {
            dataField: 'id',
            name: 'colId',
            visible: true,
            visibleIndex: 0,
            width: 100
          },
          {
            dataField: 'name',
            name: 'colName',
            visible: false,
            visibleIndex: 1,
            width: '200px'
          }
        ]
      });
    });

    it('should not throw or save if customSave is called with falsy state', () => {
      const config = service.getStateStoringConfig(storageKey);
      config?.customSave?.(null as any);
      expect(localStorage.getItem(fullKey)).toBeNull();
    });

    it('should load saved state from localStorage on customLoad', () => {
      const config = service.getStateStoringConfig(storageKey);
      const expectedState: GridSavedState = {
        columns: [
          {
            dataField: 'title',
            visible: true,
            visibleIndex: 0,
            width: 150
          }
        ]
      };

      localStorage.setItem(fullKey, JSON.stringify(expectedState));

      const loadedState = config?.customLoad?.();
      expect(loadedState as unknown).toEqual(expectedState);
    });

    it('should return null on customLoad when no data in localStorage', () => {
      const config = service.getStateStoringConfig(storageKey);
      const loadedState = config?.customLoad?.();
      expect(loadedState).toBeNull();
    });

    it('should return null and warn on customLoad when invalid JSON in localStorage', () => {
      const config = service.getStateStoringConfig(storageKey);
      spyOn(console, 'warn');
      localStorage.setItem(fullKey, 'invalid-json');

      const loadedState = config?.customLoad?.();
      expect(loadedState).toBeNull();
      expect(console.warn).toHaveBeenCalled();
    });

    it('should configure stateStoring on dxDataGrid instance', () => {
      const mockGrid = {
        option: jasmine.createSpy('option')
      } as unknown as dxDataGrid;

      service.configureStateStoring(mockGrid, storageKey);

      expect(mockGrid.option as jasmine.Spy).toHaveBeenCalledWith(
        'stateStoring',
        jasmine.objectContaining({
          enabled: true,
          type: 'custom',
          storageKey: fullKey,
          savingTimeout: GRID_STATE_STORING_CONFIG.savingTimeout
        })
      );
    });

    it('should save and load column visibility map', () => {
      const map = { formCode: true, formName: false };
      service.saveColumnVisibility(storageKey, map);

      const loaded = service.loadColumnVisibility(storageKey);
      expect(loaded).toEqual(map);
    });

    it('should clear grid state from localStorage', () => {
      localStorage.setItem(fullKey, JSON.stringify({ columns: [] }));
      expect(localStorage.getItem(fullKey)).toBeTruthy();

      service.clearGridState(storageKey);
      expect(localStorage.getItem(fullKey)).toBeNull();
    });
  });
});
