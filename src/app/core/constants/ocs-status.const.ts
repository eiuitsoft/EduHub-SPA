/** Một trạng thái OCS dùng làm nguồn lookup cho cột DataGrid; name là khóa i18n, được dịch ở component. */
export interface OcsStatusItem {
  value: boolean | string;
  name: string;
}

/** Trạng thái máy: is_online từ API là boolean. */
export const OcsDeviceStatusList: readonly OcsStatusItem[] = [
  { value: true, name: 'OCS.STATUS.ONLINE' },
  { value: false, name: 'OCS.STATUS.OFFLINE' }
];

/** Trạng thái lệnh: giá trị chuỗi do OCS trả về. */
export const OcsCommandStatusList: readonly OcsStatusItem[] = [
  { value: 'PENDING', name: 'OCS.COMMAND_STATUS.PENDING' },
  { value: 'COMPLETED', name: 'OCS.COMMAND_STATUS.COMPLETED' }
];

/** Lớp badge theo giá trị trạng thái (khóa là String(value)); giá trị lạ dùng lớp mặc định. */
export const OcsStatusBadgeClassMap: Readonly<Record<string, string>> = {
  true: 'badge-success',
  false: 'badge-secondary',
  COMPLETED: 'badge-success',
  PENDING: 'badge-warning'
};

export const OCS_STATUS_BADGE_DEFAULT_CLASS = 'badge-secondary';
