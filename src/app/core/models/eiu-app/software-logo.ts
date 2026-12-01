import { StatusEnum } from '@/core/enums/status';

export interface SoftwareLogo {
  id: string | null;
  imageUrl: string | null;
  name_VI: string | null;
  name_EN: string | null;
  description_VI: string | null;
  description_EN: string | null;
  isDeleted: boolean | null;
  sortOrder: number | null;
  status: StatusEnum | null;
  createdDate: string | null;
  modifiedDate: string | null;
}
