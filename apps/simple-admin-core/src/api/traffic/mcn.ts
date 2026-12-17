import type {
  ListMcnsResp as GenMcnListResp,
  McnSummary as GenMcnSummary,
  CreateMcnReq,
  McnInfo,
  ListMcnsReqParams,
} from '#/api/generated/trafficComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/traffic/api/desc/traffic/mcn.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** MCN 资源；id 在契约里标了 `json:"id,string"`，前端拿到的是雪花 ID 字符串。 */
export type Mcn = McnInfo;

export type McnSummary = GenMcnSummary;

/** MCN 列表参数（页码 + 扁平筛选）；契约限定 sortOrder 只能是 asc/desc，收窄回联合类型。 */
export type McnListReq = ListMcnsReqParams & {
  sortOrder?: 'asc' | 'desc';
};

export type ListMcnsResp = GenMcnListResp;

/** 新增/编辑表单载荷；更新时由调用点额外拼上 version（乐观锁，冲突返回 409）。 */
export type McnSaveReq = CreateMcnReq;

interface TrafficBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const MCNS_URL = '/traffic-api/v1/mcns';

/** MCN 列表。 */
export const getMcnList = (params: McnListReq) => {
  return requestClient.get<TrafficBaseResp<ListMcnsResp>>(MCNS_URL, { params });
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
