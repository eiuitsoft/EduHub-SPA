import { OcsCommand } from './ocs-command';
import { OcsRoot } from './ocs-root';

/** Kết quả GET /app/ocs/commands (đã xác minh với response thật). */
export interface OcsCommandList extends OcsRoot {
  total: number;
  commands: OcsCommand[];
}
