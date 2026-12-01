import { makeOcsDeviceInfo } from './ocs-device-info.mock';
import { buildOcsInfoSections, formatOcsDate } from './ocs-device-info.mapper';

const D = 'OCS.DETAIL.';

describe('buildOcsInfoSections', () => {
  const byTitle = (key: string) =>
    buildOcsInfoSections(makeOcsDeviceInfo()).find((s) => s.titleKey === D + 'SECTION.' + key);

  it('returns nothing without data', () => {
    expect(buildOcsInfoSections(null)).toEqual([]);
  });

  it('orders all twelve sections as specified', () => {
    expect(buildOcsInfoSections(makeOcsDeviceInfo()).map((s) => s.titleKey)).toEqual(
      [
        'DEVICE', 'OS', 'HARDWARE', 'CPU', 'MEMORY', 'STORAGE',
        'GRAPHICS', 'NETWORK', 'ANTIVIRUS', 'USERS_MESH', 'INVENTORY', 'COMMANDS'
      ].map((k) => D + 'SECTION.' + k)
    );
  });

  it('maps status to a badge and formats dates', () => {
    const device = byTitle('DEVICE');
    const status = device?.fields.find((f) => f.labelKey === 'COMMONS.STATUS');
    expect(status).toEqual(
      jasmine.objectContaining({ kind: 'badge', value: 'OCS.STATUS.ONLINE', badgeValue: true })
    );
    expect(device?.fields.find((f) => f.labelKey === D + 'FIELD.LAST_SEEN')?.value).toBe(
      '30/11/2026 08:00:00'
    );
    // description null phải bị ẩn
    expect(device?.fields.some((f) => f.labelKey === 'COMMONS.DESCRIPTION')).toBeFalse();
  });

  it('shows the product key as requested', () => {
    const key = byTitle('OS')?.fields.find((f) => f.labelKey === D + 'FIELD.OS_PRODUCT_KEY');
    expect(key?.value).toBe('FAKE-KEY-0000-1111');
  });

  it('maps antivirus booleans to Yes/No keys and keeps strings', () => {
    const av = byTitle('ANTIVIRUS')?.fields ?? [];
    const enabled = av.find((f) => f.labelKey === D + 'FIELD.AV_ENABLED');
    const updated = av.find((f) => f.labelKey === D + 'FIELD.AV_UPDATED');
    const firewall = av.find((f) => f.labelKey === D + 'FIELD.AV_FIREWALL');
    expect(enabled).toEqual(jasmine.objectContaining({ value: 'COMMONS.YES', isTranslationKey: true }));
    expect(updated?.value).toBe('COMMONS.NO');
    expect(firewall).toEqual(jasmine.objectContaining({ value: 'ON', isTranslationKey: false }));
  });

  it('turns remote_url, full_url and screenshot url into link fields', () => {
    const mesh = byTitle('USERS_MESH')?.fields.filter((f) => f.kind === 'link') ?? [];
    expect(mesh.map((f) => f.labelKey)).toEqual([
      D + 'FIELD.MESH_REMOTE_URL',
      D + 'FIELD.MESH_FULL_URL'
    ]);
    const shot = byTitle('INVENTORY')?.fields.find((f) => f.kind === 'link');
    expect(shot?.value).toBe('https://mesh.example.test/shot.png');
  });

  it('shows only the software count, not the list', () => {
    const count = byTitle('INVENTORY')?.fields.find((f) => f.labelKey === D + 'FIELD.SOFTWARE_COUNT');
    expect(count?.value).toBe('42');
  });

  it('hides empty arrays and drops sections left empty', () => {
    const sections = buildOcsInfoSections(
      makeOcsDeviceInfo({
        graphics: [],
        networks: [],
        recent_commands: [],
        storage: { drives: [], physical_disks: [] }
      })
    );
    const titles = sections.map((s) => s.titleKey);
    expect(titles).not.toContain(D + 'SECTION.GRAPHICS');
    expect(titles).not.toContain(D + 'SECTION.NETWORK');
    expect(titles).not.toContain(D + 'SECTION.STORAGE');
    expect(titles).not.toContain(D + 'SECTION.COMMANDS');
    // upn_users rỗng không tạo bảng, logged_in_users vẫn có
    const mesh = sections.find((s) => s.titleKey === D + 'SECTION.USERS_MESH');
    expect(mesh?.tables.map((t) => t.subtitleKey)).toEqual([D + 'TABLE.LOGGED_IN_USERS']);
  });

  it('paginates only long tables', () => {
    const net = byTitle('NETWORK')?.tables[0];
    expect(net?.rows.length).toBe(12);
    expect(net?.pageable).toBeTrue();
    expect(byTitle('GRAPHICS')?.tables[0].pageable).toBeFalse();
  });

  it('maps recent commands with translated or raw status and formatted dates', () => {
    const rows = byTitle('COMMANDS')?.tables[0].rows ?? [];
    expect(rows[0]).toEqual(
      jasmine.objectContaining({
        statusText: 'OCS.COMMAND_STATUS.COMPLETED',
        statusIsKey: true,
        created_at: '30/11/2026 07:58:00'
      })
    );
    expect(rows[1]).toEqual(
      jasmine.objectContaining({ statusText: 'WEIRD', statusIsKey: false, executed_at: undefined })
    );
  });

  it('keeps unparsable dates as-is', () => {
    expect(formatOcsDate('not a date')).toBe('not a date');
    expect(formatOcsDate(null)).toBeUndefined();
  });
});
