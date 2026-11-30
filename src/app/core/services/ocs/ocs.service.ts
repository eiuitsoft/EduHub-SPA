import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { OperationResult } from '@/core/models/general/operation-result';
import { OcsCommandList } from '@/core/models/ocs/ocs-command-list';
import { OcsDeviceInfo } from '@/core/models/ocs/ocs-device-info';
import { OcsDeviceList } from '@/core/models/ocs/ocs-device-list';
import { OcsSoftwareList } from '@/core/models/ocs/ocs-software-list';
import { environment } from 'environments/environment';
import { map, Observable } from 'rxjs';

/** Gốc API OCS chỉ-đọc: API_URL đã kết thúc bằng /api nên không ghép API_VERSION. */
const OCS_API_URL = `${environment.API_URL}/app/ocs`;

/**
 * Client API OCS chỉ-đọc cho các màn hình OCS.
 * Không kế thừa BaseService vì API OCS không theo mẫu CRUD (Add/GetAll...).
 * Mọi method trả về `data` của OperationResult, tức JSON gốc của OCS.
 */
@Injectable({
  providedIn: 'root'
})
export class OcsService {
  private readonly _http = inject(HttpClient);

  /** Danh sách mọi máy kèm trạng thái online/offline. */
  getDevices(): Observable<OcsDeviceList> {
    return this._get<OcsDeviceList>(`${OCS_API_URL}/devices`);
  }

  /** Thông số chi tiết một máy. Tên máy được encode để không phá vỡ đường dẫn. */
  getDevice(name: string): Observable<OcsDeviceInfo> {
    return this._get<OcsDeviceInfo>(this._deviceUrl(name));
  }

  /** Danh mục phần mềm đã cài trên một máy. */
  getSoftware(name: string): Observable<OcsSoftwareList> {
    return this._get<OcsSoftwareList>(`${this._deviceUrl(name)}/software`);
  }

  /**
   * Lịch sử lệnh gần nhất. Chỉ gắn ?device= khi có tên máy;
   * không truyền thì API trả lệnh của mọi máy.
   */
  getCommands(device?: string): Observable<OcsCommandList> {
    let params = new HttpParams();
    if (device) {
      params = params.set('device', device);
    }
    return this._get<OcsCommandList>(`${OCS_API_URL}/commands`, params);
  }

  private _deviceUrl(name: string): string {
    return `${OCS_API_URL}/devices/${encodeURIComponent(name)}`;
  }

  /** Gọi GET và bóc `data` khỏi OperationResult. */
  private _get<T>(url: string, params?: HttpParams): Observable<T> {
    return this._http
      .get<OperationResult>(url, { params })
      .pipe(map((result) => result.data as T));
  }
}
