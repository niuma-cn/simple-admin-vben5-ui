import { requestClient } from '#/api/request';

/** MCN 列表项（与 service/traffic/api 契约一致）。 */
export interface Mcn {
  businessUnit: string;
  code: number;
  cooperationStatus: number;
  dealAmount: number;
  efficiencyRate: number;
  id: number | string;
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

export interface McnListReq {
  businessUnit?: string;
  name?: string;
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  status?: number;
}

export interface McnListResp {
  data: Mcn[];
  summary: McnSummary;
  total: number;
}

export interface McnSaveReq {
  businessUnit?: string;
  code?: number;
  dealAmount?: number;
  efficiencyRate?: number;
  mcnType?: string;
  mediaAccount?: string;
  monthlyValidLeads?: number;
  name: string;
  settlementAmount?: number;
  status?: number;
}

export interface McnUpdateReq extends McnSaveReq {
  id: string;
}

interface TrafficBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** MCN 列表：MCN 名称、合作状态、所属事业部筛选 + 排序。 */
export const getMcnList = (params: McnListReq) => {
  return requestClient.post<TrafficBaseResp<McnListResp>>(
    '/traffic-api/mcn/list',
    params,
  );
};

/** 新建 MCN。 */
export const createMcn = (params: McnSaveReq) => {
  return requestClient.post<TrafficBaseResp<Mcn>>(
    '/traffic-api/mcn/create',
    params,
  );
};

/** 编辑 MCN。 */
export const updateMcn = (params: McnUpdateReq) => {
  return requestClient.post<TrafficBaseResp<Mcn>>(
    '/traffic-api/mcn/update',
    params,
  );
};

/** 取消合作。 */
export const cancelMcn = (id: string) => {
  return requestClient.post<TrafficBaseResp<Mcn>>('/traffic-api/mcn/cancel', {
    id,
  });
};
