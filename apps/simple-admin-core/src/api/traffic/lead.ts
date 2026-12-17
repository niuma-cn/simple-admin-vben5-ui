import type {
  ListLeadsResp as GenLeadListResp,
  LeadInfo,
  ListLeadsReqParams,
} from '#/api/generated/trafficComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/traffic/api/desc/traffic/lead.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** 流量线索资源；id 在契约里标了 `json:"id,string"`，前端拿到的是雪花 ID 字符串。 */
export type TrafficLead = LeadInfo;

/** 线索列表参数（页码 + 扁平筛选）；契约限定 sortOrder 只能是 asc/desc，收窄回联合类型。 */
export type LeadListReq = ListLeadsReqParams & {
  sortOrder?: 'asc' | 'desc';
};

export type ListLeadsResp = GenLeadListResp;

interface TrafficBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 线索列表。 */
export const getLeadList = (params: LeadListReq) => {
  return requestClient.get<TrafficBaseResp<ListLeadsResp>>(
    '/traffic-api/v1/leads',
    { params },
  );
};
