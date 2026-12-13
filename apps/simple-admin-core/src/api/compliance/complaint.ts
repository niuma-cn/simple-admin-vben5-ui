import { requestClient } from '#/api/request';

/** 合规投诉资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface ComplianceComplaint {
  age: number;
  clientAccount: string;
  clientName: string;
  complaintCategory: number;
  complaintDate: string;
  completedTime: string;
  content: string;
  contractAmount: number;
  gender: number;
  id: string;
  processResult: number;
  processTime: string;
  progress: number;
  reason: number;
  refundAmount: number;
  remark: string;
  submitChannel: number;
  thirdPartyFlag: null | number;
  violationCircumstance: number;
  violationStage: number;
}

/** 投诉列表参数（页码 + 扁平筛选）。 */
export interface ComplaintListReq {
  page?: number;
  pageSize?: number;
  clientName?: string;
  clientAccount?: string;
  processResult?: number;
  submitChannel?: number;
  orderNo?: string;
  /** 业务人员 ID：雪花 ID 用字符串传递，避免 JS 精度丢失。 */
  employeeId?: string;
  deptName?: string;
  requestDateStart?: string;
  requestDateEnd?: string;
}

export interface ComplaintListResp {
  data: ComplianceComplaint[];
  total: number;
}

interface ComplianceBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 机构投诉记录。 */
export const getComplaintList = (params: ComplaintListReq) => {
  return requestClient.get<ComplianceBaseResp<ComplaintListResp>>(
    '/compliance-api/v1/complaints',
    { params },
  );
};
