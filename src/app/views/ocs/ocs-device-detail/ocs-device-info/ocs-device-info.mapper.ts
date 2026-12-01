import { format, isValid, parse } from 'date-fns';
import { OcsCommandStatusList } from '@/core/constants/ocs-status.const';
import { OcsDeviceInfo, OcsScalar } from '@/core/models/ocs/ocs-device-info';

/** API trả thời gian dạng "YYYY-MM-DD HH:mm:ss"; hiển thị cùng định dạng với các grid. */
const OCS_API_DATE_FORMAT = 'yyyy-MM-dd HH:mm:ss';
const OCS_DISPLAY_DATE_FORMAT = 'dd/MM/yyyy HH:mm:ss';
/** Số dòng mỗi trang của bảng nhúng có thể dài (danh sách card mạng ~20 dòng). */
const OCS_TABLE_PAGE_SIZE = 5; // giống bảng nhúng FormFlow (5 dòng/trang) để trang chi tiết gọn
const YES_KEY = 'COMMONS.YES';
const NO_KEY = 'COMMONS.NO';
const D = 'OCS.DETAIL.';

/** Cách hiển thị một trường: ô chỉ đọc, badge trạng thái hoặc liên kết. */
export type OcsInfoFieldKind = 'text' | 'badge' | 'link';

/** Một trường chỉ đọc đã sẵn sàng hiển thị (template không tự tính toán). */
export interface OcsInfoField {
  labelKey: string;
  value: string;
  /** true khi value là khóa i18n (Có/Không, ONLINE/OFFLINE). */
  isTranslationKey: boolean;
  kind: OcsInfoFieldKind;
  /** Giá trị đưa vào pipe ocsStatusBadgeClass khi kind = 'badge'. */
  badgeValue?: boolean | string;
}

/** Cột của bảng nhúng; isStatus = hiển thị badge trạng thái lệnh. */
export interface OcsInfoColumn {
  field: string;
  captionKey: string;
  isStatus?: boolean;
}

/** Bảng nhúng cho dữ liệu dạng mảng; bảng rỗng không được tạo ra. */
export interface OcsInfoTable {
  subtitleKey?: string;
  columns: OcsInfoColumn[];
  rows: Record<string, unknown>[];
  pageable: boolean;
  pageSize: number;
}

/** Một nhóm có tiêu đề: gồm các ô chỉ đọc và/hoặc các bảng nhúng. */
export interface OcsInfoSection {
  titleKey: string;
  fields: OcsInfoField[];
  tables: OcsInfoTable[];
}

/** Đổi chuỗi thời gian của API sang dd/MM/yyyy HH:mm:ss; không parse được thì giữ nguyên để không mất dữ liệu. */
export function formatOcsDate(value: string | null | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const parsed = parse(value, OCS_API_DATE_FORMAT, new Date());
  return isValid(parsed) ? format(parsed, OCS_DISPLAY_DATE_FORMAT) : value;
}

const isBlank = (value: unknown): boolean =>
  value === null || value === undefined || value === '';

/** Ô văn bản/số; trả undefined khi thiếu để trường bị ẩn. */
function text(labelKey: string, value: unknown): OcsInfoField | undefined {
  return isBlank(value)
    ? undefined
    : { labelKey, value: String(value), isTranslationKey: false, kind: 'text' };
}

/** Boolean hiển thị Có/Không; giá trị chuỗi (một số trường antivirus) giữ nguyên. */
function scalar(labelKey: string, value: OcsScalar | undefined): OcsInfoField | undefined {
  if (typeof value === 'boolean') {
    return {
      labelKey,
      value: value ? YES_KEY : NO_KEY,
      isTranslationKey: true,
      kind: 'text'
    };
  }
  return text(labelKey, value);
}

function date(labelKey: string, value: string | null | undefined): OcsInfoField | undefined {
  return text(labelKey, formatOcsDate(value));
}

/** Trạng thái máy: badge Trực tuyến/Ngoại tuyến theo is_online. */
function onlineBadge(labelKey: string, isOnline: boolean | undefined): OcsInfoField | undefined {
  return typeof isOnline === 'boolean'
    ? {
        labelKey,
        value: isOnline ? 'OCS.STATUS.ONLINE' : 'OCS.STATUS.OFFLINE',
        isTranslationKey: true,
        kind: 'badge',
        badgeValue: isOnline
      }
    : undefined;
}

/** Liên kết mở tab mới; value là URL, template chỉ hiện chú thích đã dịch thay vì URL dài. */
function link(labelKey: string, url: string | null | undefined): OcsInfoField | undefined {
  return isBlank(url)
    ? undefined
    : { labelKey, value: url as string, isTranslationKey: false, kind: 'link' };
}

function table(
  columns: OcsInfoColumn[],
  rows: readonly object[] | undefined,
  subtitleKey?: string
): OcsInfoTable[] {
  if (!rows?.length) {
    return [];
  }
  return [
    {
      subtitleKey,
      columns,
      rows: [...rows] as Record<string, unknown>[],
      pageable: rows.length > OCS_TABLE_PAGE_SIZE,
      pageSize: OCS_TABLE_PAGE_SIZE
    }
  ];
}

const col = (field: string, captionKey: string): OcsInfoColumn => ({ field, captionKey });

/** Trạng thái lệnh có khóa dịch thì dịch, ngược lại giữ nguyên chữ OCS trả về. */
function commandStatus(status: string | null | undefined): { text: string; isKey: boolean } {
  const known = OcsCommandStatusList.find((item) => item.value === status);
  return known
    ? { text: known.name, isKey: true }
    : { text: status ?? '', isKey: false };
}

function section(
  titleKey: string,
  fields: (OcsInfoField | undefined)[],
  tables: OcsInfoTable[] = []
): OcsInfoSection {
  return {
    titleKey,
    fields: fields.filter((f): f is OcsInfoField => f !== undefined),
    tables
  };
}

/**
 * Đổi response `device_info` thành các nhóm hiển thị theo thứ tự cố định.
 * Trường thiếu/rỗng bị ẩn, mảng rỗng không tạo bảng, nhóm không còn gì thì bị bỏ.
 * Time O(F + R) với F = số trường cố định, R = tổng số dòng các bảng; Space O(F + R).
 */
export function buildOcsInfoSections(info: OcsDeviceInfo | null): OcsInfoSection[] {
  if (!info) {
    return [];
  }
  const { device, realtime_status: rt, operating_system: os, hardware: hw } = info;
  const { cpu, memory, storage, antivirus: av, meshcentral: mesh, user, inventory: inv } = info;
  const shot = info.screenshot;

  const sections: OcsInfoSection[] = [
    section(D + 'SECTION.DEVICE', [
      text(D + 'FIELD.DEVICE_ID', device?.id),
      text('COMMONS.NAME', device?.name),
      text(D + 'FIELD.UUID', device?.uuid),
      text(D + 'FIELD.ASSET_TAG', device?.asset_tag),
      text('COMMONS.DESCRIPTION', device?.description),
      onlineBadge('COMMONS.STATUS', rt?.is_online),
      date(D + 'FIELD.LAST_SEEN', rt?.last_seen),
      text(D + 'FIELD.SECONDS_AGO', rt?.seconds_ago),
      text(D + 'FIELD.CLIENT_IP', rt?.client_ip),
      text(D + 'FIELD.RESPONSE_STATUS', info.status)
    ]),
    section(D + 'SECTION.OS', [
      text(D + 'FIELD.OS_NAME', os?.name),
      text(D + 'FIELD.OS_VERSION', os?.version),
      text(D + 'FIELD.OS_ARCH', os?.arch),
      text(D + 'FIELD.OS_COMMENTS', os?.comments),
      text(D + 'FIELD.OS_PRODUCT_ID', os?.product_id),
      // Người dùng yêu cầu hiển thị đầy đủ, kể cả khóa sản phẩm
      text(D + 'FIELD.OS_PRODUCT_KEY', os?.product_key)
    ]),
    section(D + 'SECTION.HARDWARE', [
      text(D + 'FIELD.SYSTEM_MANUFACTURER', hw?.system_manufacturer),
      text(D + 'FIELD.SYSTEM_MODEL', hw?.system_model),
      text(D + 'FIELD.SERIAL_NUMBER', hw?.serial_number),
      text(D + 'FIELD.MOTHERBOARD_MANUFACTURER', hw?.motherboard_manufacturer),
      text(D + 'FIELD.MOTHERBOARD_MODEL', hw?.motherboard_model),
      text(D + 'FIELD.MOTHERBOARD_SERIAL', hw?.motherboard_serial),
      text(D + 'FIELD.BIOS_VERSION', hw?.bios_version),
      text(D + 'FIELD.BIOS_DATE', hw?.bios_date)
    ]),
    section(
      D + 'SECTION.CPU',
      [
        text(D + 'FIELD.CPU_NAME', cpu?.primary_name),
        text(D + 'FIELD.CPU_SPEED', cpu?.speed_mhz),
        text(D + 'FIELD.CPU_CORES', cpu?.cores)
      ],
      table(
        [
          col('manufacturer', D + 'COL.MANUFACTURER'),
          col('model', D + 'COL.MODEL'),
          col('speed_mhz', D + 'COL.SPEED_MHZ'),
          col('cores', D + 'COL.CORES'),
          col('threads', D + 'COL.THREADS'),
          col('current_speed', D + 'COL.CURRENT_SPEED'),
          col('arch', D + 'COL.ARCH'),
          col('socket', D + 'COL.SOCKET')
        ],
        cpu?.details,
        D + 'TABLE.CPU_DETAILS'
      )
    ),
    section(
      D + 'SECTION.MEMORY',
      [
        text(D + 'FIELD.MEMORY_TOTAL_MB', memory?.total_mb),
        text(D + 'FIELD.MEMORY_TOTAL_GB', memory?.total_gb)
      ],
      table(
        [
          col('slot', D + 'COL.SLOT'),
          col('capacity_mb', D + 'COL.CAPACITY_MB'),
          col('type', D + 'COL.TYPE'),
          col('speed', D + 'COL.SPEED'),
          col('caption', D + 'COL.CAPTION'),
          col('description', 'COMMONS.DESCRIPTION'),
          col('serial_number', D + 'FIELD.SERIAL_NUMBER')
        ],
        memory?.slots,
        D + 'TABLE.MEMORY_SLOTS'
      )
    ),
    section(D + 'SECTION.STORAGE', [], [
      ...table(
        [
          col('letter', D + 'COL.LETTER'),
          col('label', D + 'COL.LABEL'),
          col('type', D + 'COL.TYPE'),
          col('filesystem', D + 'COL.FILESYSTEM'),
          col('total_gb', D + 'COL.TOTAL_GB'),
          col('free_gb', D + 'COL.FREE_GB'),
          col('used_gb', D + 'COL.USED_GB'),
          col('used_percent', D + 'COL.USED_PERCENT')
        ],
        storage?.drives,
        D + 'TABLE.DRIVES'
      ),
      ...table(
        [
          col('name', 'COMMONS.NAME'),
          col('manufacturer', D + 'COL.MANUFACTURER'),
          col('model', D + 'COL.MODEL'),
          col('size_gb', D + 'COL.SIZE_GB'),
          col('type', D + 'COL.TYPE'),
          col('serial_number', D + 'FIELD.SERIAL_NUMBER'),
          col('firmware', D + 'COL.FIRMWARE')
        ],
        storage?.physical_disks,
        D + 'TABLE.PHYSICAL_DISKS'
      )
    ]),
    section(
      D + 'SECTION.GRAPHICS',
      [],
      table(
        [
          col('name', 'COMMONS.NAME'),
          col('chipset', D + 'COL.CHIPSET'),
          col('memory_mb', D + 'COL.MEMORY_MB'),
          col('resolution', D + 'COL.RESOLUTION')
        ],
        info.graphics
      )
    ),
    section(
      D + 'SECTION.NETWORK',
      [],
      table(
        [
          col('description', 'COMMONS.DESCRIPTION'),
          col('type', D + 'COL.TYPE'),
          col('mac_address', D + 'COL.MAC_ADDRESS'),
          col('ip_address', D + 'COL.IP_ADDRESS'),
          col('subnet_mask', D + 'COL.SUBNET_MASK'),
          col('gateway', D + 'COL.GATEWAY'),
          col('subnet', D + 'COL.SUBNET'),
          col('status', 'COMMONS.STATUS')
        ],
        info.networks
      )
    ),
    section(D + 'SECTION.ANTIVIRUS', [
      text(D + 'FIELD.AV_PRODUCT', av?.product),
      scalar(D + 'FIELD.AV_ENABLED', av?.enabled),
      scalar(D + 'FIELD.AV_UPDATED', av?.updated),
      scalar(D + 'FIELD.AV_REALTIME', av?.realtime_protection),
      scalar(D + 'FIELD.AV_TAMPER', av?.tamper_protection),
      text(D + 'FIELD.AV_SIGNATURE_VERSION', av?.signature_version),
      date(D + 'FIELD.AV_SIGNATURE_UPDATED', av?.signature_last_updated),
      scalar(D + 'FIELD.AV_FIREWALL', av?.firewall),
      text(D + 'FIELD.AV_WSC_STATUS', av?.wsc_status)
    ]),
    section(
      D + 'SECTION.USERS_MESH',
      [
        text(D + 'FIELD.LAST_USER', user?.last_user),
        text(D + 'FIELD.WORKGROUP', user?.workgroup),
        text(D + 'FIELD.DOMAIN', user?.domain),
        scalar(D + 'FIELD.HAS_MESH_AGENT', mesh?.has_mesh_agent),
        text(D + 'FIELD.MESH_NODE_ID', mesh?.node_id),
        link(D + 'FIELD.MESH_REMOTE_URL', mesh?.remote_url),
        link(D + 'FIELD.MESH_FULL_URL', mesh?.full_url)
      ],
      [
        ...table(
          [col('user', D + 'COL.USER')],
          mesh?.logged_in_users?.map((u) => ({ user: u })),
          D + 'TABLE.LOGGED_IN_USERS'
        ),
        ...table(
          [col('user', D + 'COL.USER')],
          mesh?.upn_users?.map((u) => ({ user: u })),
          D + 'TABLE.UPN_USERS'
        )
      ]
    ),
    section(D + 'SECTION.INVENTORY', [
      date(D + 'FIELD.LAST_INVENTORY', inv?.last_inventory),
      date(D + 'FIELD.LAST_CONTACT', inv?.last_contact),
      text(D + 'FIELD.AGENT_VERSION', inv?.agent_version),
      // Danh sách phần mềm đầy đủ ở tab Phần mềm; ở đây chỉ hiện số lượng
      text(D + 'FIELD.SOFTWARE_COUNT', info.software?.count),
      date(D + 'FIELD.TIMESTAMP', info.timestamp),
      scalar(D + 'FIELD.HAS_SCREENSHOT', shot?.has_screenshot),
      text(D + 'FIELD.SCREENSHOT_STATE', shot?.state),
      date(D + 'FIELD.SCREENSHOT_UPDATED_AT', shot?.updated_at),
      text(D + 'FIELD.SCREENSHOT_SIZE_BYTES', shot?.size_bytes),
      link(D + 'FIELD.SCREENSHOT_URL', shot?.url)
    ]),
    section(
      D + 'SECTION.COMMANDS',
      [],
      table(
        [
          col('id', 'OCS.COMMANDS.COLUMN.ID'),
          col('command', 'OCS.COMMANDS.COLUMN.COMMAND'),
          col('params', 'OCS.COMMANDS.COLUMN.PARAMS'),
          { field: 'statusText', captionKey: 'COMMONS.STATUS', isStatus: true },
          col('created_at', 'OCS.COMMANDS.COLUMN.CREATED_AT'),
          col('executed_at', 'OCS.COMMANDS.COLUMN.EXECUTED_AT')
        ],
        info.recent_commands?.map((c) => {
          const status = commandStatus(c.status);
          return {
            id: c.id,
            command: c.command,
            params: c.params,
            status: c.status,
            statusText: status.text,
            statusIsKey: status.isKey,
            created_at: formatOcsDate(c.created_at),
            executed_at: formatOcsDate(c.executed_at)
          };
        })
      )
    )
  ];

  // Bỏ nhóm không có gì để hiển thị
  return sections.filter((s) => s.fields.length > 0 || s.tables.length > 0);
}
