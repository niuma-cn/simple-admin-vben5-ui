import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type {
  OauthProviderInfo as OauthProviderInfoGen,
  ListOauthProvidersResp as OauthProviderListRespGen,
  ListOauthProvidersReqParams,
  UpdateOauthProviderReq as GenUpdateOauthProviderReq,
} from '#/api/generated/memberComponents';

import { requestClient } from '#/api/request';

export type OauthProviderInfo = OauthProviderInfoGen & { version: number };
export type ListOauthProvidersResp = OauthProviderListRespGen;

const BASE = '/mms-api/v1/oauth-providers';

export const getOauthProviderList = (params: ListOauthProvidersReqParams) =>
  requestClient.get<BaseDataResp<ListOauthProvidersResp>>(BASE, { params });

export const createOauthProvider = (params: OauthProviderInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateOauthProvider = (
  params: GenUpdateOauthProviderReq & { id: number },
) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteOauthProvider = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getOauthProviderById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<OauthProviderInfo>>(`${BASE}/${params.id}`);
