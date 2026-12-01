import { DepartmentManagerInfo } from './department-manager-info';

export interface UserToken {
  id: string;
  fullName: string;
  phoneNumber: string;
  given_name: string;
  unique_name: string;
  family_name: string;
  picture: string;
  avatar: string;
  email: string;
  iat: string;
  jti: string;
  userId: string;
  role: string;
  roles: string[];
  /** Mã quyền chức năng (vd `ocs.devices.read`, `ocs.*`) nếu app token có cấp; FormFlow không có trường này. */
  permissions?: string[];
  departmentId: string;
  departmentName_VI: string;
  departmentName_EN: string;
  departmentCode: string;
  departmentManagerInfo?: DepartmentManagerInfo;
}

export interface KeycloakTokenModel {
  acr: string;
  allowed_origins: string[];
  aud: string[];
  auth_time: number;
  azp: string;
  email: string;
  email_verified: boolean;
  exp: number;
  family_name: string;
  given_name: string;
  iat: number;
  iss: string;
  jti: string;
  name: string;
  preferred_username: string;
  realm_access: {
    roles: string[];
  };
  resource_access: {
    [key: string]: {
      roles: string[];
    };
  };
  scope: string;
  sid: string;
  sub: string;
  typ: string;
  user_id: string;
}
