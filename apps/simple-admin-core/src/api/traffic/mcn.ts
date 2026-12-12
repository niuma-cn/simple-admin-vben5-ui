import { requestClient } from '#/api/request';

/** MCN 资源（AIP-122，资源名形如 mcns/123）。 */
export interface Mcn {
  businessUnit: string;
  code: number;
  cooperationStatus: number;
  createTime: string;
  dealAmount: number;
  efficiencyRate: number;
  id: number | string;
  mcnName: string;
  mcnType: string;
  mediaAccount: string;
  monthlyValidLeads: number;
  name: string;
  settlementAmount: number;
  updateTime: string;
  updaterName: string;
}

export interface McnSummary {
  cooperatingCount: number;
  monthlyLeadCount: number;
  monthlySettlementAmount: number;
}

/** AIP-158/160/132 列表参数。 */
export interface McnListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
}

export interface McnListResp {
  mcns: Mcn[];
  nextPageToken: string;
  summary: McnSummary;
  totalSize: number;
}

export interface McnSaveReq {
  businessUnit?: string;
  code?: number;
  cooperationStatus?: number;
  dealAmount?: number;
  efficiencyRate?: number;
  mcnName: string;
  mcnType?: string;
  mediaAccount?: string;
  monthlyValidLeads?: number;
  settlementAmount?: number;
}

interface TrafficBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const MCNS_URL = '/traffic-api/v1/mcns';

/** MCN 列表（AIP-158/160/132）。 */
export const getMcnList = (params: McnListReq) => {
  return requestClient.get<TrafficBaseResp<McnListResp>>(MCNS_URL, { params });
};

/** 创建（AIP-133）。 */
export const createMcn = (data: McnSaveReq) => {
  return requestClient.post<TrafficBaseResp<Mcn>>(MCNS_URL, data);
};

/** 局部更新（AIP-134）。 */
export const updateMcn = (
  id: string,
  data: McnSaveReq,
  updateMask?: string,
) => {
  return requestClient.request<TrafficBaseResp<Mcn>>(`${MCNS_URL}/${id}`, {
    data,
    method: 'PATCH',
    params: updateMask ? { update_mask: updateMask } : undefined,
  });
};

/** 取消合作（方案 C 子路径，幂等）。 */
export const cancelMcn = (id: string) => {
  return requestClient.post<TrafficBaseResp<Mcn>>(
    `${MCNS_URL}/${id}/cancel`,
    {},
  );
};

/** 从资源名里取末段 id（mcns/123 → 123）。 */
export const mcnId = (name?: string) => (name ?? '').split('/').pop() ?? '';
