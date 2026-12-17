import type {
  ListSystemsReqParams,
  ListSystemsResp,
  SystemInfo as GenSystemInfo,
  UpdateSystemReq as GenUpdateSystemReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseListResp, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type SystemInfo = GenSystemInfo & { version: number };
export type SystemListResp = BaseListResp<SystemInfo>;

const BASE = '/sys-api/v1/systems';

export const getSystemList = (params: ListSystemsReqParams) =>
  requestClient.get<BaseDataResp<ListSystemsResp>>(BASE, { params });

export const createSystem = (params: SystemInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateSystem = (params: GenUpdateSystemReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteSystem = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getSystemById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<SystemInfo>>(`${BASE}/${params.id}`);
