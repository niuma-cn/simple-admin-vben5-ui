import type {
  ListPositionsReqParams,
  ListPositionsResp,
  PositionInfo as GenPositionInfo,
  UpdatePositionReq as GenUpdatePositionReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseListResp, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type PositionInfo = GenPositionInfo & { version: number };
export type PositionListResp = BaseListResp<PositionInfo>;

const BASE = '/sys-api/v1/positions';

export const getPositionList = (params: ListPositionsReqParams) =>
  requestClient.get<BaseDataResp<ListPositionsResp>>(BASE, { params });

export const createPosition = (params: PositionInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updatePosition = (params: GenUpdatePositionReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deletePosition = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getPositionById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<PositionInfo>>(`${BASE}/${params.id}`);
