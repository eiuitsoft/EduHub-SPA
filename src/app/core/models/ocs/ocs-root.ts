/**
 * Phần gốc JSON OCS trả về (nằm trong OperationResult.data của EduHub-API).
 * API chỉ chuyển tiếp khi OCS báo status = "success", nên status luôn có mặt.
 */
export interface OcsRoot {
  status: string;
}
