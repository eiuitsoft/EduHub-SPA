import { UserToken } from '@/core/models/user/user-token';

type UserRoleSource =
  | Partial<Pick<UserToken, 'role' | 'roles'>>
  | null
  | undefined;
type UserAccessSource =
  | Partial<Pick<UserToken, 'role' | 'roles' | 'permissions'>>
  | null
  | undefined;

/** Role mà backend cấp toàn quyền (giữ đúng cách viết do hệ thống cấp). */
const FULL_ACCESS_ROLES = ['Admin', 'SuperAdmin', 'SupperAdmin'];

function normalizeRolesValue(roles: unknown): string[] {
  if (!roles) {
    return [];
  }

  if (Array.isArray(roles)) {
    return roles.filter(
      (role): role is string => typeof role === 'string' && !!role
    );
  }

  if (typeof roles === 'string') {
    try {
      const parsed = JSON.parse(roles);

      if (Array.isArray(parsed)) {
        return parsed.filter(
          (role): role is string => typeof role === 'string' && !!role
        );
      }
    } catch {
      return roles ? [roles] : [];
    }

    return roles ? [roles] : [];
  }

  return [];
}

/**
 * Permission: array, JSON array string, hoặc chuỗi ngăn cách bởi dấu phẩy/khoảng trắng.
 * Time O(n), space O(n).
 */
export function normalizePermissions(value: unknown): string[] {
  let items: string[] = [];

  if (Array.isArray(value)) {
    items = value.filter(
      (item): item is string => typeof item === 'string' && !!item
    );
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
    items = Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string => typeof item === 'string' && !!item
        )
      : text.split(/[\s,]+/);
  }

  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

export function parseUserRoles(user: UserRoleSource): string[] {
  if (!user) {
    return [];
  }

  const roles = normalizeRolesValue(user.roles);

  if (roles.length) {
    return [...new Set(roles)];
  }

  return user.role ? [user.role] : [];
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

/**
 * Khớp quy tắc backend: Admin/SuperAdmin có mọi quyền; còn lại cần mã chính xác,
 * `*`, hoặc wildcard tiền tố như `ocs.*` trong `permissions` của app token.
 */
export function hasPermission(
  user: UserAccessSource,
  required: string | null | undefined
): boolean {
  const code = required?.trim();
  if (!code) {
    return false;
  }

  if (isAdminUser(user)) {
    return true;
  }

  return normalizePermissions(user?.permissions).some((granted) => {
    if (granted === '*' || granted === code) {
      return true;
    }
    // `ocs.*` khớp mọi mã bắt đầu bằng `ocs.`
    return granted.endsWith('.*') && code.startsWith(granted.slice(0, -1));
  });
}
