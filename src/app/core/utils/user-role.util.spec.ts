import {
  hasAnyRole,
  hasPermission,
  normalizePermissions,
  parseUserRoles
} from './user-role.util';

describe('user-role.util', () => {
  describe('parseUserRoles / hasAnyRole', () => {
    it('dedupes the roles array and falls back to the single role', () => {
      expect(parseUserRoles({ role: '', roles: ['Admin', 'Admin'] })).toEqual([
        'Admin'
      ]);
      expect(parseUserRoles({ role: 'Staff', roles: [] })).toEqual(['Staff']);
      expect(parseUserRoles(null)).toEqual([]);
    });

    it('matches any allowed role and allows when none are required', () => {
      const user = { role: '', roles: ['Staff'] };
      expect(hasAnyRole(user, ['Admin', 'Staff'])).toBeTrue();
      expect(hasAnyRole(user, ['Admin'])).toBeFalse();
      expect(hasAnyRole(user, undefined)).toBeTrue();
    });
  });

  describe('normalizePermissions', () => {
    it('handles array, comma/space string and JSON array string', () => {
      const expected = ['ocs.devices.read', 'ocs.software.read'];
      expect(normalizePermissions(expected)).toEqual(expected);
      expect(
        normalizePermissions('ocs.devices.read, ocs.software.read')
      ).toEqual(expected);
      expect(
        normalizePermissions('ocs.devices.read ocs.software.read')
      ).toEqual(expected);
      expect(
        normalizePermissions('["ocs.devices.read","ocs.software.read"]')
      ).toEqual(expected);
    });

    it('returns empty for empty or invalid values', () => {
      expect(normalizePermissions(undefined)).toEqual([]);
      expect(normalizePermissions('')).toEqual([]);
      expect(normalizePermissions(42)).toEqual([]);
    });
  });

  describe('hasPermission', () => {
    const user = (permissions: unknown, roles: string[] = []) => ({
      role: '',
      roles,
      permissions: normalizePermissions(permissions)
    });

    it('matches an exact code', () => {
      expect(
        hasPermission(user(['ocs.devices.read']), 'ocs.devices.read')
      ).toBeTrue();
      expect(
        hasPermission(user(['ocs.devices.read']), 'ocs.software.read')
      ).toBeFalse();
    });

    it('matches prefix wildcard and star', () => {
      expect(hasPermission(user(['ocs.*']), 'ocs.commands.read')).toBeTrue();
      expect(hasPermission(user(['ocs.*']), 'hr.users.read')).toBeFalse();
      expect(hasPermission(user(['ocs.*']), 'ocsx.read')).toBeFalse();
      expect(hasPermission(user(['*']), 'anything.at.all')).toBeTrue();
    });

    it('grants everything to Admin, SuperAdmin and SupperAdmin', () => {
      for (const role of ['Admin', 'SuperAdmin', 'SupperAdmin']) {
        expect(hasPermission(user([], [role]), 'ocs.devices.read')).toBeTrue();
      }
      expect(
        hasPermission(user([], ['Staff']), 'ocs.devices.read')
      ).toBeFalse();
    });

    it('denies when empty', () => {
      expect(hasPermission(user([]), 'ocs.devices.read')).toBeFalse();
      expect(hasPermission(undefined, 'ocs.devices.read')).toBeFalse();
      expect(hasPermission(user(['*']), '')).toBeFalse();
    });

    it('works with the three permission claim shapes', () => {
      for (const raw of [
        ['ocs.devices.read'],
        'ocs.devices.read',
        '["ocs.devices.read"]'
      ]) {
        expect(hasPermission(user(raw), 'ocs.devices.read')).toBeTrue();
      }
    });
  });
});
