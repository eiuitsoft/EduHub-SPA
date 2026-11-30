import { OcsRoot } from './ocs-root';
import { OcsSoftwareItem } from './ocs-software-item';

/** Kết quả GET /app/ocs/devices/{name}/software (đã xác minh với response thật). */
export interface OcsSoftwareList extends OcsRoot {
  devices_count: number;
  devices: string[];
  total_apps: number;
  apps: OcsSoftwareItem[];
}
