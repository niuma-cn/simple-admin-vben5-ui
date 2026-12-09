import { requestClient } from '#/api/request';

/** 流量线索中心列表项（与 service/traffic/api 契约一致）。 */
export interface TrafficLead {
  campaignId: string;
  id: number;
  leadNo: string;
  mobile: string;
  name: string;
  ownerName: string;
  receivedAt: string;
  sourceChannel: string;
  status: number;
}

export interface LeadListReq {
  keyword?: string;
  ownerUserId?: number;
  page?: number;
  pageSize?: number;
  receivedAtEnd?: string;
  receivedAtStart?: string;
  sourceChannel?: string;
  status?: number;
}

export interface LeadListResp {
  data: TrafficLead[];
  total: number;
}

interface TrafficBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 线索中心：分页 + 关键词/来源渠道/状态/跟进人/接收时间区间筛选。 */
export const getLeadList = (params: LeadListReq) => {
  return requestClient.post<TrafficBaseResp<LeadListResp>>(
    '/traffic-api/lead/list',
    params,
  );
};
