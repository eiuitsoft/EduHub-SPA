/** Hệ điều hành của máy (đã xác minh với response thật). */
export interface OcsDeviceOs {
  name: string;
  version: string;
  arch: string | null;
}

/** Phần cứng của máy. */
export interface OcsDeviceHardware {
  manufacturer: string;
  model: string;
  serial_number: string;
  bios_version: string;
  asset_tag: string | null;
  cpu: string;
  cpu_cores: number | null;
  memory_mb: number | null;
  memory_gb: number | null;
}

/** Người dùng đăng nhập trên máy. */
export interface OcsDeviceUser {
  user_id: string | null;
  workgroup: string | null;
  domain: string | null;
}

/** Ảnh chụp màn hình gần nhất; updated_at là unix seconds. */
export interface OcsDeviceScreenshot {
  has_screenshot: boolean;
  url: string | null;
  updated_at: number | null;
  state: 'live' | 'stale' | 'none';
}

/**
 * Một máy được quản lý bởi OCS (đã xác minh với response thật, khóa tên máy là `name`).
 * KHÔNG khai báo meshcentral: remote_url của nó chứa token đăng nhập.
 */
export interface OcsDevice {
  id: number;
  name: string;
  state: 'ONLINE' | 'OFFLINE';
  is_online: boolean;
  last_seen: string;
  seconds_ago: number;
  /** Có thể gồm nhiều IP nối bằng "/". */
  ip_address: string;
  heartbeat_ip: string;
  /** Có thể rỗng. */
  mac_address: string;
  os: OcsDeviceOs;
  hardware: OcsDeviceHardware;
  user: OcsDeviceUser;
  last_inventory: string;
  agent_version: string;
  screenshot: OcsDeviceScreenshot;
}
