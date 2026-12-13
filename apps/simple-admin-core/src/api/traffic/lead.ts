import { requestClient } from '#/api/request';

/** 流量线索资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface TrafficLead {
  account: string;
  adPage: string;
  addedAt: string;
  avatar: string;
  blockReason: string;
  campaignId: string;
  followStatus: string;
  id: string;
  leadName: string;
  leadNo: string;
  mobileMasked: string;
  ownerName: string;
  platform: string;
  quality: string;
  receiveMethod: string;
  receivedAt: string;
  sales: string;
  sourceChannel: string;
  stage: string;
  status: number;
  touchMethod: string;
  unionId: string;
  updatedAt: string;
  updatedBy: string;
  wecom: string;
}

/** 线索列表参数（页码 + 扁平筛选）。 */
export interface LeadListReq {
  page?: number;
  pageSize?: number;
  createTimeStart?: string;
  createTimeEnd?: string;
  businessUnit?: string;
  platform?: string;
  account?: string;
  adPage?: string;
  sales?: string;
  stage?: string;
  quality?: string;
  followStatus?: string;
  teacher?: string;
  touchMethod?: string;
  keyword?: string;
  sourceChannel?: string;
  status?: number;
  ownerUserId?: number;
  receivedAtStart?: string;
  receivedAtEnd?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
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

/** 线索列表。 */
export const getLeadList = (params: LeadListReq) => {
  return requestClient.get<TrafficBaseResp<LeadListResp>>(
    '/traffic-api/v1/leads',
    { params },
  );
};
