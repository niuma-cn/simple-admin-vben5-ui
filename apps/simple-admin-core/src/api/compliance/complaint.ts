import { requestClient } from '#/api/request';

/** 合规投诉资源（AIP-122，资源名形如 complaints/123）。 */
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
  name: string;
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

/** AIP-158/160/132 列表参数。 */
export interface ComplaintListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
}

export interface ComplaintListResp {
  complaints: ComplianceComplaint[];
  nextPageToken: string;
  totalSize: number;
}

interface ComplianceBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 机构投诉记录（AIP-158/160/132）。 */
export const getComplaintList = (params: ComplaintListReq) => {
  return requestClient.get<ComplianceBaseResp<ComplaintListResp>>(
    '/compliance-api/v1/complaints',
    { params },
  );
};
