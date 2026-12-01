import { OcsRoot } from './ocs-root';

/** Giá trị đơn lẻ OCS trả về; một số số liệu đến dưới dạng chuỗi nên không ép kiểu hẹp hơn. */
export type OcsScalar = string | number | boolean | null;

/** Thông tin định danh của máy (khóa tên máy là `name`). */
export interface OcsInfoDevice {
  id: number;
  name: string;
  uuid: string | null;
  asset_tag: string | null;
  description: string | null;
}

/** Trạng thái thời gian thực; last_seen dạng "YYYY-MM-DD HH:mm:ss". */
export interface OcsInfoRealtimeStatus {
  state: string;
  is_online: boolean;
  last_seen: string | null;
  seconds_ago: number | null;
  client_ip: string | null;
}

export interface OcsInfoOperatingSystem {
  name: string | null;
  version: string | null;
  arch: string | null;
  comments: string | null;
  product_id: string | null;
  product_key: string | null;
}

export interface OcsInfoHardware {
  system_manufacturer: string | null;
  system_model: string | null;
  serial_number: string | null;
  motherboard_manufacturer: string | null;
  motherboard_model: string | null;
  motherboard_serial: string | null;
  bios_version: string | null;
  bios_date: string | null;
}

export interface OcsInfoCpuDetail {
  manufacturer: string | null;
  model: string | null;
  /** Đến dưới dạng chuỗi. */
  speed_mhz: OcsScalar;
  cores: number | null;
  threads: number | null;
  current_speed: OcsScalar;
  arch: string | null;
  socket: string | null;
}

export interface OcsInfoCpu {
  primary_name: string | null;
  speed_mhz: OcsScalar;
  cores: number | null;
  details: OcsInfoCpuDetail[];
}

export interface OcsInfoMemorySlot {
  capacity_mb: number | null;
  type: string | null;
  speed: OcsScalar;
  caption: string | null;
  description: string | null;
  slot: number | null;
  serial_number: string | null;
}

export interface OcsInfoMemory {
  total_mb: number | null;
  total_gb: number | null;
  slots: OcsInfoMemorySlot[];
}

export interface OcsInfoDrive {
  letter: string | null;
  label: string | null;
  type: string | null;
  filesystem: string | null;
  total_gb: number | null;
  free_gb: number | null;
  used_gb: number | null;
  used_percent: number | null;
}

export interface OcsInfoPhysicalDisk {
  name: string | null;
  manufacturer: string | null;
  model: string | null;
  size_gb: number | null;
  type: string | null;
  serial_number: string | null;
  firmware: string | null;
}

export interface OcsInfoStorage {
  drives: OcsInfoDrive[];
  physical_disks: OcsInfoPhysicalDisk[];
}

export interface OcsInfoGraphics {
  name: string | null;
  chipset: string | null;
  /** Đến dưới dạng chuỗi. */
  memory_mb: OcsScalar;
  resolution: string | null;
}

export interface OcsInfoNetwork {
  description: string | null;
  type: string | null;
  mac_address: string | null;
  ip_address: string | null;
  subnet_mask: string | null;
  gateway: string | null;
  subnet: string | null;
  status: string | null;
}

/** Giá trị antivirus có thể là chuỗi hoặc boolean tùy sản phẩm. */
export interface OcsInfoAntivirus {
  product: string | null;
  enabled: OcsScalar;
  updated: OcsScalar;
  realtime_protection: OcsScalar;
  tamper_protection: OcsScalar;
  signature_version: string | null;
  signature_last_updated: string | null;
  firewall: OcsScalar;
  wsc_status: string | null;
}

/** Danh sách phần mềm đầy đủ lấy từ endpoint /software; ở đây chỉ dùng count. */
export interface OcsInfoSoftware {
  count: number | null;
}

/** remote_url/full_url chứa token đăng nhập MeshCentral; chỉ hiển thị dạng liên kết. */
export interface OcsInfoMeshcentral {
  has_mesh_agent: boolean | null;
  node_id: string | null;
  remote_url: string | null;
  full_url: string | null;
  logged_in_users: string[];
  upn_users: string[];
}

export interface OcsInfoUser {
  last_user: string | null;
  workgroup: string | null;
  domain: string | null;
}

export interface OcsInfoInventory {
  last_inventory: string | null;
  last_contact: string | null;
  agent_version: string | null;
}

export interface OcsInfoScreenshot {
  has_screenshot: boolean | null;
  url: string | null;
  updated_at: string | null;
  size_bytes: number | null;
  state: string | null;
}

export interface OcsInfoRecentCommand {
  id: number;
  command: string;
  params: string | null;
  /** Ví dụ "COMPLETED". */
  status: string;
  created_at: string | null;
  executed_at: string | null;
}

/**
 * Thông số chi tiết một máy (GET /app/ocs/devices/{name}, action OCS `device_info`),
 * đã xác minh với response thật. Khác hoàn toàn với dạng phần tử của danh sách máy.
 * Các nhóm để optional vì mapper phải chịu được response thiếu nhóm.
 */
export interface OcsDeviceInfo extends OcsRoot {
  device?: OcsInfoDevice;
  realtime_status?: OcsInfoRealtimeStatus;
  operating_system?: OcsInfoOperatingSystem;
  hardware?: OcsInfoHardware;
  cpu?: OcsInfoCpu;
  memory?: OcsInfoMemory;
  storage?: OcsInfoStorage;
  graphics?: OcsInfoGraphics[];
  networks?: OcsInfoNetwork[];
  antivirus?: OcsInfoAntivirus;
  software?: OcsInfoSoftware;
  meshcentral?: OcsInfoMeshcentral;
  user?: OcsInfoUser;
  inventory?: OcsInfoInventory;
  screenshot?: OcsInfoScreenshot;
  recent_commands?: OcsInfoRecentCommand[];
  /** Dạng "YYYY-MM-DD HH:mm:ss". */
  timestamp?: string;
}
