import type { BaseDataResp, BaseResp, BaseUUIDReq, BaseUUIDsReq } from '#/api/model/baseModel';
import type {
  TokenInfo as GenTokenInfo,
  ListTokensReqParams,
  ListTokensResp as GenListTokensResp,
  ListPlatformTokensReqParams,
  ListPlatformTokensResp,
  UpdatePlatformTokenReq as GenUpdatePlatformTokenReq,
  UpdateTokenReq as GenUpdateTokenReq,
  DeletePlatformTokenReq as GenDeletePlatformTokenReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type TokenInfo = GenTokenInfo & { version: number };
export type ListPlatformTokensReq = ListPlatformTokensReqParams;
export type DeletePlatformTokenReq = GenDeletePlatformTokenReq;
export type UpdatePlatformTokenReq = GenUpdatePlatformTokenReq;

const BASE = '/sys-api/v1/tokens';
const PLATFORM_BASE = '/sys-api/v1/platform/tokens';

export const getTokenList = (params: ListTokensReqParams) =>
  requestClient.get<BaseDataResp<GenListTokensResp>>(BASE, { params });

export const updateToken = (params: GenUpdateTokenReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteToken = (params: BaseUUIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getTokenById = (params: BaseUUIDReq) =>
  requestClient.get<BaseDataResp<TokenInfo>>(`${BASE}/${params.id}`);

export const logout = (id: string) =>
  requestClient.delete<BaseResp>(`/sys-api/v1/users/${id}/tokens`);

export const getPlatformTokenList = (params: ListPlatformTokensReq) =>
  requestClient.get<BaseDataResp<ListPlatformTokensResp>>(PLATFORM_BASE, { params });

export const updatePlatformToken = (params: UpdatePlatformTokenReq & { id: string }) =>
  requestClient.put<BaseResp>(`${PLATFORM_BASE}/${params.id}`, params);

export const deletePlatformToken = (params: DeletePlatformTokenReq) =>
  requestClient.post<BaseResp>(`${PLATFORM_BASE}/deletions`, params);
