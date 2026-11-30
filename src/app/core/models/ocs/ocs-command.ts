/** Một lệnh trong hàng đợi OCS (đã xác minh với response thật). */
export interface OcsCommand {
  id: number;
  device_name: string;
  target_hardware_id: number;
  /** Ví dụ "take_screenshot". */
  command: string;
  /** Ví dụ "COMPLETED". */
  status: string;
  created_at: string;
  executed_at: string | null;
  params: string;
  operation_log_id: number | null;
  equipment_id: string | null;
  expires_at: string | null;
}
