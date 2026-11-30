import { StatusEnum } from '../enums/status';
import { DataCommon } from '../models/general/data-common';

export const StatusConst = [
  {
    value: StatusEnum.DeActive,
    name: 'Khóa'
  },
  {
    value: StatusEnum.Active,
    name: 'Hoạt động'
  }
] as DataCommon[];
