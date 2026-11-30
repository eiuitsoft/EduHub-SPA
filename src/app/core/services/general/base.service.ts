import { OperationResult } from '@/core/models/general/operation-result';
import { HttpClient } from '@angular/common/http';
import { inject, Inject, Injectable } from '@angular/core';
import { createSecureStore } from '@/core/utils/devextreme-store.util';
import DataSource from 'devextreme/data/data_source';
import { environment } from 'environments/environment';
import { catchError, map, Observable } from 'rxjs';
import { KeycloakService } from 'keycloak-angular';

const API_URL = `${environment.API_URL}/${environment.API_VERSION}`;

@Injectable({
  providedIn: 'root'
})
export class BaseService<T> implements IBaseService<T> {
  //Inject service
  protected _httpClient = inject(HttpClient);
  protected readonly _keycloakService = inject(KeycloakService);
  constructor(@Inject(String) public entity: string) {}

  // Luôn lấy token mới mỗi lần gọi
  get keycloakToken(): string {
    // Tự động lấy token từ Keycloak instance, không cần xử lý async/await phức tạp
    return this._keycloakService.getKeycloakInstance()?.token || '';
  }

  validate(entity: T): Observable<boolean> {
    const url = `${API_URL}/${this.entity}/Validate${this.entity}`;
    return this._httpClient.get<boolean>(url).pipe(
      catchError((err) => {
        throw err;
      })
    );
  }

  // Thêm tài nguyên mới
  add(entity: T): Observable<OperationResult> {
    const url = `${API_URL}/${this.entity}/Add${this.entity}`;
    return this._httpClient.post<OperationResult>(url, entity).pipe(
      catchError((err) => {
        throw err;
      })
    );
  }

  // Lấy danh sách tất cả tài nguyên
  getAll(): Observable<T[]> {
    const url = `${API_URL}/${this.entity}/GetAll${this.entity}`;
    return this._httpClient.get<any>(url).pipe(
      map((x) => x as T[]),
      catchError((err) => {
        throw err;
      })
    );
  }

  // Lấy tài nguyên theo ID
  getById(id: string | number): Observable<T> {
    const url = `${API_URL}/${this.entity}/GetById${this.entity}/${id}`;
    return this._httpClient.get<T>(url).pipe(
      catchError((err) => {
        throw err;
      })
    );
  }

  // Sửa thông tin tài nguyên
  update(entity: Partial<T>): Observable<OperationResult> {
    const url = `${API_URL}/${this.entity}/Update${this.entity}`;
    return this._httpClient.put<OperationResult>(url, entity).pipe(
      catchError((err) => {
        throw err;
      })
    );
  }

  // Xóa tài nguyên
  delete(id: string | number): Observable<OperationResult> {
    const url = `${API_URL}/${this.entity}/Delete${this.entity}/${id}`;
    return this._httpClient.delete<OperationResult>(url).pipe(
      catchError((err) => {
        throw err;
      })
    );
  }

  loadDataGrid(filter?: any, sort?: any) {
    return new DataSource({
      store: createSecureStore({
        key: `id`,
        loadUrl: `${API_URL}/${this.entity}/LoadDxoGrid`,
        deleteUrl: `${API_URL}/${this.entity}/Delete${this.entity}`,
        updateUrl: `${API_URL}/${this.entity}/Update${this.entity}`,
        insertUrl: `${API_URL}/${this.entity}/Add${this.entity}`
      }, this._keycloakService),
      paginate: true,
      pageSize: 10,
      filter: filter,
      sort: sort
    });
  }

  loadDataLookup(filter?: any, sort?: any) {
    const dataSourceFilter = filter ? filter : null;
    return {
      store: createSecureStore({
        key: 'id',
        loadUrl: `${API_URL}/${this.entity}/LoadDataLookup`
      }, this._keycloakService),
      paginate: true,
      pageSize: 10,
      filter: dataSourceFilter,
      sort: sort
    };
  }
}
export interface IBaseService<T> {
  add(entity: T): Observable<OperationResult>;
  update(entity: T): Observable<OperationResult>;
  delete(id: string): Observable<OperationResult>;
  getById(id: string): Observable<T>;
  validate(entity: T): Observable<boolean>;
  getAll(): Observable<Array<T>>;
  loadDataGrid(): any;
  loadDataLookup(): any;
}
