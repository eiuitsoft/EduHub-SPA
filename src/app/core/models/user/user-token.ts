/** Current user derived from the Keycloak access token (no backend call). */
export interface UserToken {
  userId: string;
  fullName: string;
  email: string;
  picture: string;
  /** Role names from the `role` claim. */
  roles: string[];
  /** Permission codes from the `permissions` claim (e.g. `ocs.devices.read`, `ocs.*`). */
  permissions: string[];
}

/** Subset of Keycloak access token claims used by the SPA. */
export interface KeycloakClaims {
  sub?: string;
  name?: string;
  preferred_username?: string;
  email?: string;
  picture?: string;
  role?: unknown;
  permissions?: unknown;
  [key: string]: unknown;
}
