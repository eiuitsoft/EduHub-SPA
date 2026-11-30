/** Một phần mềm trên máy (đã xác minh với response thật). */
export interface OcsSoftwareItem {
  name: string;
  publisher: string;
  /** Có thể là chữ như "Mặc định" / "Tích hợp". */
  version: string;
  /** Vắng mặt ở app builtin. */
  folder?: string;
  exe_name: string;
  full_path: string;
  run_command: string;
  /** Chuỗi class font-awesome từ OCS. */
  icon: string;
  /** Văn bản tiếng Việt từ OCS. */
  category: string;
  /** Chỉ có (true) ở app builtin. */
  is_builtin?: boolean;
  devices: string[];
}
