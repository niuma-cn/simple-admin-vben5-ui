import { requestClient } from '#/api/request';

/**
 * 合规机构投诉列表项（与 service/compliance/api 契约一致）。
 *
 * 状态码原值返回，中文标签由页面字典映射；金额单位为分；
 * thirdPartyFlag 为 null 表示未填。
 */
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
  id: number;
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

export interface ComplaintListReq {
  clientAccount?: string;
  clientName?: string;
  deptName?: string;
  employeeId?: number;
  orderNo?: string;
  page?: number;
  pageSize?: number;
  processResult?: number;
  requestDateEnd?: string;
  requestDateStart?: string;
  submitChannel?: number;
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

/** 机构投诉记录：分页 + 客户/处理结果/上报渠道/订单/人员/部门/登记日期筛选。 */
export const getComplaintList = (params: ComplaintListReq) => {
  return requestClient.post<ComplianceBaseResp<ComplaintListResp>>(
    '/compliance-api/complaint/list',
    params,
  );
};
