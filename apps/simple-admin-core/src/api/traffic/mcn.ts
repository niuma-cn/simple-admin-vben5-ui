import { requestClient } from '#/api/request';

/** MCN 资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface Mcn {
  businessUnit: string;
  code: number;
  cooperationStatus: number;
  createTime: string;
  dealAmount: number;
  efficiencyRate: number;
  id: string;
  mcnName: string;
  mcnType: string;
  mediaAccount: string;
  monthlyValidLeads: number;
  settlementAmount: number;
  updateTime: string;
  updaterName: string;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version: number;
}

export interface McnSummary {
  cooperatingCount: number;
  monthlyLeadCount: number;
  monthlySettlementAmount: number;
}

/** MCN 列表参数（页码 + 扁平筛选）。 */
export interface McnListReq {
  page?: number;
  pageSize?: number;
  mcnName?: string;
  status?: number;
  businessUnit?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface McnListResp {
  data: Mcn[];
  summary: McnSummary;
  total: number;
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

/** MCN 列表。 */
export const getMcnList = (params: McnListReq) => {
  return requestClient.get<TrafficBaseResp<McnListResp>>(MCNS_URL, { params });
};

/** 创建。 */
export const createMcn = (data: McnSaveReq) => {
  return requestClient.post<TrafficBaseResp<Mcn>>(MCNS_URL, data);
};

/** 整表单更新 + 乐观锁：version 为打开表单时读到的版本号，冲突返回 409。 */
export const updateMcn = (
  id: string,
  data: McnSaveReq & { version: number },
) => {
  return requestClient.request<TrafficBaseResp<Mcn>>(`${MCNS_URL}/${id}`, {
    data,
    method: 'PATCH',
  });
};

/** 取消合作（子路径，幂等）。 */
export const cancelMcn = (id: string) => {
  return requestClient.post<TrafficBaseResp<Mcn>>(
    `${MCNS_URL}/${id}/cancel`,
    {},
  );
};

/** 统一把资源 id 转成字符串。 */
export const mcnId = (id?: number | string) => String(id ?? '');
