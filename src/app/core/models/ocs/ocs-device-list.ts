import { OcsDevice } from './ocs-device';
import { OcsRoot } from './ocs-root';

/** Kết quả GET /app/ocs/devices (đã xác minh với response thật). */
export interface OcsDeviceList extends OcsRoot {
  total: number;
  online_count: number;
  offline_count: number;
  devices: OcsDevice[];
  /** Dạng "YYYY-MM-DD HH:mm:ss". */
  timestamp: string;
}
