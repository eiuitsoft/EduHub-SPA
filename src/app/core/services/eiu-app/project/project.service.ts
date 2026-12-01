import { Project } from '@/core/models/eiu-app/project';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';

const API_URL = `${environment.API_EIU_APP}/Project`;

/** Đọc danh sách phần mềm EIU từ EIU-App trung tâm, dùng cho app launcher (port từ FormFlow-SPA). */
@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly _httpClient = inject(HttpClient);

  /** GET Project/GetAllProject: toàn bộ phần mềm hiển thị trên menu launcher. */
  getAllProject(): Observable<Project[]> {
    return this._httpClient.get<Project[]>(`${API_URL}/GetAllProject`);
  }
}
