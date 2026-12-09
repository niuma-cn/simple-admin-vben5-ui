import { requestClient } from '#/api/request';

/** 流量线索中心列表项（列顺序对齐参考页面）。 */
export interface TrafficLead {
  account: string;
  adPage: string;
  addedAt: string;
  avatar: string;
  blockReason: string;
  campaignId: string;
  followStatus: string;
  id: number;
  leadNo: string;
  mobileMasked: string;
  name: string;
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

/** 搜索条件顺序对齐参考页面。 */
export interface LeadListReq {
  account?: string;
  adPage?: string;
  businessUnit?: string;
  createTimeEnd?: string;
  createTimeStart?: string;
  followStatus?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
  platform?: string;
  quality?: string;
  sales?: string;
  stage?: string;
  teacher?: string;
  touchMethod?: string;
  /** 旧筛选，保留兼容。 */
  ownerUserId?: number;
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

/** 线索中心：日期/事业部/平台/媒体账号/广告页/阶段/质量/加粉/线索信息/主播/触发。 */
export const getLeadList = (params: LeadListReq) => {
  return requestClient.post<TrafficBaseResp<LeadListResp>>(
    '/traffic-api/lead/list',
    params,
  );
};
