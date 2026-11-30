import { StatusEnum } from '@/core/enums/status';

export class BaseEntity {
  id?: string;
  isDeleted?: boolean;
  status?: StatusEnum;
  createdBy?: string | null;
  modifiedBy?: string | null;
  createdDate?: string;
  modifiedDate?: string;
}
