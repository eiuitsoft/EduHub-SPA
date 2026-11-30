import {
  buildUserFromClaims,
  extractRolesFromClaims,
  hasPermission,
  hasUsableAccess,
  isSuperAdminUser,
  normalizePermissions
} from './user-role.util';

describe('user-role.util', () => {
  describe('extractRolesFromClaims', () => {
    it('reads the role claim array', () => {
      const claims = {
        role: ['Admin', 'offline_access', 'Admin']
      };
      expect(extractRolesFromClaims(claims)).toEqual([
        'Admin',
        'offline_access'
      ]);
    });

    it('accepts a single string and a JSON array string', () => {
      expect(extractRolesFromClaims({ role: 'Staff' })).toEqual(['Staff']);
      expect(extractRolesFromClaims({ role: '["A","B"]' })).toEqual(['A', 'B']);
    });

    it('returns empty for missing claims', () => {
      expect(extractRolesFromClaims({})).toEqual([]);
      expect(extractRolesFromClaims(null)).toEqual([]);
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

  describe('buildUserFromClaims', () => {
    it('maps sub, name, email, roles and permissions', () => {
      const user = buildUserFromClaims({
        sub: 'u1',
        name: 'Jane Doe',
        preferred_username: 'jane',
        email: 'jane@eiu.edu.vn',
        role: ['Admin'],
        permissions: 'ocs.*'
      });
      expect(user).toEqual({
        userId: 'u1',
        fullName: 'Jane Doe',
        email: 'jane@eiu.edu.vn',
        picture: '',
        roles: ['Admin'],
        permissions: ['ocs.*']
      });
    });

    it('returns undefined without sub', () => {
      expect(buildUserFromClaims({})).toBeUndefined();
    });
  });

  describe('access helpers', () => {
    it('hasUsableAccess ignores built-in Keycloak roles', () => {
      expect(
        hasUsableAccess({
          roles: ['offline_access', 'uma_authorization', 'default-roles-eiu'],
          permissions: []
        })
      ).toBeFalse();
      expect(hasUsableAccess({ roles: ['Admin'], permissions: [] })).toBeTrue();
      expect(hasUsableAccess({ roles: [], permissions: ['ocs.*'] })).toBeTrue();
    });

    it('isSuperAdminUser only matches SuperAdmin spellings', () => {
      expect(isSuperAdminUser({ roles: ['SupperAdmin'] })).toBeTrue();
      expect(isSuperAdminUser({ roles: ['Admin'] })).toBeFalse();
    });
  });
});
