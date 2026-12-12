import { requestClient } from '#/api/request';

/** 流量线索资源（AIP-122，资源名形如 leads/123）。 */
export interface TrafficLead {
  account: string;
  adPage: string;
  addedAt: string;
  avatar: string;
  blockReason: string;
  campaignId: string;
  followStatus: string;
  id: number;
  leadName: string;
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

/** AIP-158/160/132 列表参数。 */
export interface LeadListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
}

export interface LeadListResp {
  leads: TrafficLead[];
  nextPageToken: string;
  totalSize: number;
}

interface TrafficBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 线索列表（AIP-158/160/132）。 */
export const getLeadList = (params: LeadListReq) => {
  return requestClient.get<TrafficBaseResp<LeadListResp>>(
    '/traffic-api/v1/leads',
    { params },
  );
};
