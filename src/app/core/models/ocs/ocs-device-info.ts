import { OcsDevice } from './ocs-device';
import { OcsRoot } from './ocs-root';

/**
 * Thông số chi tiết một máy (GET /app/ocs/devices/{name}).
 * CHƯA có response thật nên mọi trường của máy đều optional; không đoán thêm.
 */
export type OcsDeviceInfo = OcsRoot & Partial<OcsDevice>;
