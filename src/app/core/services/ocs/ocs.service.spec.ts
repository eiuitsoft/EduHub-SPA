import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'environments/environment';
import { OcsService } from './ocs.service';

const OCS_URL = `${environment.API_URL}/app/ocs`;

describe('OcsService', () => {
  let service: OcsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(OcsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('getDevices calls GET /app/ocs/devices', () => {
    service.getDevices().subscribe();

    const req = httpMock.expectOne(`${OCS_URL}/devices`);
    expect(req.request.method).toBe('GET');
    req.flush(okResult({ status: 'success', devices: [] }));
  });

  it('getDevice calls GET /app/ocs/devices/{name}', () => {
    service.getDevice('PC-LAB1-05').subscribe();

    const req = httpMock.expectOne(`${OCS_URL}/devices/PC-LAB1-05`);
    expect(req.request.method).toBe('GET');
    req.flush(okResult({ status: 'success' }));
  });

  it('getDevice encodes the device name in the path', () => {
    service.getDevice('PC LAB/1?x=y').subscribe();

    const req = httpMock.expectOne(`${OCS_URL}/devices/PC%20LAB%2F1%3Fx%3Dy`);
    expect(req.request.method).toBe('GET');
    req.flush(okResult({ status: 'success' }));
  });

  it('getSoftware calls GET /app/ocs/devices/{name}/software with encoded name', () => {
    service.getSoftware('PC LAB/1').subscribe();

    const req = httpMock.expectOne(`${OCS_URL}/devices/PC%20LAB%2F1/software`);
    expect(req.request.method).toBe('GET');
    req.flush(okResult({ status: 'success' }));
  });

  it('getCommands omits the device param when it is not provided', () => {
    service.getCommands().subscribe();

    const req = httpMock.expectOne(`${OCS_URL}/commands`);
    expect(req.request.params.has('device')).toBeFalse();
    req.flush(okResult({ status: 'success' }));
  });

  it('getCommands omits the device param when it is an empty string', () => {
    service.getCommands('').subscribe();

    const req = httpMock.expectOne(`${OCS_URL}/commands`);
    expect(req.request.params.has('device')).toBeFalse();
    req.flush(okResult({ status: 'success' }));
  });

  it('getCommands adds ?device= when the device is provided', () => {
    service.getCommands('PC-LAB1-05').subscribe();

    const req = httpMock.expectOne(`${OCS_URL}/commands?device=PC-LAB1-05`);
    expect(req.request.params.get('device')).toBe('PC-LAB1-05');
    req.flush(okResult({ status: 'success' }));
  });

  it('unwraps OperationResult.data into the OCS payload', () => {
    const payload = { status: 'success', total: 1, devices: [{ name: 'A-1' }] };
    let received: unknown;

    service.getDevices().subscribe((data) => (received = data));
    httpMock.expectOne(`${OCS_URL}/devices`).flush(okResult(payload));

    expect(received).toEqual(payload);
  });
});

/** Dựng OperationResult giống EduHub-API trả về khi thành công. */
function okResult(data: unknown) {
  return { statusCode: 200, message: '', success: true, data };
}
