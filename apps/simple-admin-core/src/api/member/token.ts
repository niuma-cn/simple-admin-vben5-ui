import type { BaseDataResp, BaseIDsReq, BaseResp, BaseUUIDReq } from '#/api/model/baseModel';
import type {
  TokenInfo as TokenInfoGen,
  ListTokensResp as TokenListRespGen,
  ListTokensReqParams,

  UpdateTokenReq as GenUpdateTokenReq,
} from '#/api/generated/memberComponents';

import { requestClient } from '#/api/request';

export type TokenInfo = TokenInfoGen & { version: number };
export type ListTokensResp = TokenListRespGen;

const BASE = '/mms-api/v1/tokens';

export const getTokenList = (params: ListTokensReqParams) =>
  requestClient.get<BaseDataResp<ListTokensResp>>(BASE, { params });

export const updateToken = (params: GenUpdateTokenReq & { id: string }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteToken = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getTokenById = (params: BaseUUIDReq) =>
  requestClient.get<BaseDataResp<TokenInfo>>(`${BASE}/${params.id}`);

export const logout = (id: string) =>
  requestClient.delete<BaseResp>(`/mms-api/v1/members/${id}/tokens`);
