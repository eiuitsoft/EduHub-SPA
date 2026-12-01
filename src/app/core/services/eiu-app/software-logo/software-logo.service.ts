import { SoftwareLogo } from '@/core/models/eiu-app/software-logo';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';

const API_URL = `${environment.API_EIU_APP}/SoftwareLogo`;

/** Đọc logo phần mềm từ EIU-App trung tâm (port từ FormFlow-SPA). */
@Injectable({
  providedIn: 'root'
})
export class SoftwareLogoService {
  private readonly _httpClient = inject(HttpClient);

  /** GET SoftwareLogo/GetByStatusActive: logo đang được kích hoạt. */
  getByStatusActive(): Observable<SoftwareLogo> {
    return this._httpClient.get<SoftwareLogo>(`${API_URL}/GetByStatusActive`);
  }
}
