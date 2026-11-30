export interface OperationResult {
  statusCode: number;
  message: string;
  success: boolean;
  data: any;
}

export class ResultImport {
  totalRow?: number | null;
  totalRowError?: number | null;
  totalRowSuccess?: number | null;
  fileError?: Blob | null;
}
