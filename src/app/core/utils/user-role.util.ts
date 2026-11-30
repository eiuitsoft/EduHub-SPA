import { KeycloakClaims, UserToken } from '@/core/models/user/user-token';

type UserRoleSource = Pick<UserToken, 'roles'> | null | undefined;
type UserAccessSource =
  | Partial<Pick<UserToken, 'roles' | 'permissions'>>
  | null
  | undefined;

/** Roles that the backend grants every permission to (spelling as issued by Keycloak). */
const FULL_ACCESS_ROLES = ['Admin', 'SuperAdmin', 'SupperAdmin'];
const SUPER_ADMIN_ROLES = ['SuperAdmin', 'SupperAdmin'];

/** Built-in Keycloak roles that do not grant anything inside the application. */
const BUILT_IN_ROLE_PATTERN =
  /^(offline_access|uma_authorization|default-roles-.*)$/;

function onlyStrings(values: unknown[]): string[] {
  return values.filter(
    (value): value is string => typeof value === 'string' && !!value
  );
}

/** Role claim: array of strings, JSON array string or a single role name. */
function normalizeRolesValue(roles: unknown): string[] {
  if (Array.isArray(roles)) {
    return onlyStrings(roles);
  }

  if (typeof roles === 'string' && roles) {
    try {
      const parsed = JSON.parse(roles);
      if (Array.isArray(parsed)) {
        return onlyStrings(parsed);
      }
    } catch {
      // Not JSON: treat as a single role name.
    }
    return [roles];
  }

  return [];
}

/**
 * Permission claim: array, JSON array string, or comma/space separated string.
 * Time O(n), space O(n).
 */
export function normalizePermissions(value: unknown): string[] {
  let items: string[] = [];

  if (Array.isArray(value)) {
    items = onlyStrings(value);
  } else if (typeof value === 'string' && value.trim()) {
    const text = value.trim();
    let parsed: unknown = null;
    if (text.startsWith('[')) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    items = Array.isArray(parsed) ? onlyStrings(parsed) : text.split(/[\s,]+/);
  }

  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

/** Roles come from the `role` claim of the Keycloak access token. */
export function extractRolesFromClaims(
  claims: KeycloakClaims | null | undefined
): string[] {
  return [...new Set(normalizeRolesValue(claims?.role))];
}

/** Build the SPA user from decoded access token claims. */
export function buildUserFromClaims(
  claims: KeycloakClaims | null | undefined
): UserToken | undefined {
  if (!claims?.sub) {
    return undefined;
  }

  return {
    userId: claims.sub,
    fullName: claims.name || claims.preferred_username || '',
    email: claims.email || '',
    picture: typeof claims.picture === 'string' ? claims.picture : '',
    roles: extractRolesFromClaims(claims),
    permissions: normalizePermissions(claims.permissions)
  };
}

export function parseUserRoles(user: UserRoleSource): string[] {
  return user?.roles ? [...new Set(user.roles)] : [];
}

export function hasAnyRole(
  user: UserRoleSource,
  allowedRoles: string[] | null | undefined
): boolean {
  if (!allowedRoles?.length) {
    return true;
  }

  const userRoles = parseUserRoles(user);

  return userRoles.some((role) => allowedRoles.includes(role));
}

export function isAdminUser(user: UserRoleSource): boolean {
  return parseUserRoles(user).some((role) => FULL_ACCESS_ROLES.includes(role));
}

export function isSuperAdminUser(user: UserRoleSource): boolean {
  return parseUserRoles(user).some((role) => SUPER_ADMIN_ROLES.includes(role));
}

/**
 * Mirror of the backend rule: Admin/SuperAdmin get everything; otherwise an
 * exact code, `*`, or a prefix wildcard such as `ocs.*` must match.
 */
export function hasPermission(
  user: UserAccessSource,
  required: string | null | undefined
): boolean {
  const code = required?.trim();
  if (!code) {
    return false;
  }

  if (isAdminUser(user as UserRoleSource)) {
    return true;
  }

  return normalizePermissions(user?.permissions).some((granted) => {
    if (granted === '*' || granted === code) {
      return true;
    }
    // `ocs.*` matches every code starting with `ocs.`
    return granted.endsWith('.*') && code.startsWith(granted.slice(0, -1));
  });
}

/** A user can enter the app when it has an application role or any permission. */
export function hasUsableAccess(user: UserAccessSource): boolean {
  const appRoles = parseUserRoles(user as UserRoleSource).filter(
    (role) => !BUILT_IN_ROLE_PATTERN.test(role)
  );

  return (
    appRoles.length > 0 || normalizePermissions(user?.permissions).length > 0
  );
}
