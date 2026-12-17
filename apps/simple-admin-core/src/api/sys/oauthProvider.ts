import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type {
  ListOauthProvidersReq,
  LoginOauthReq,
  OauthProviderInfo,
} from './model/oauthProviderModel';
import type {
  HandleOauthCallbackResp,
  ListOauthProvidersResp as GenListOauthProvidersResp,
  LoginOauthResp,
  UpdateOauthProviderReq as GenUpdateOauthProviderReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type {
  ListOauthProvidersReq,
  ListOauthProvidersResp,
  LoginOauthReq,
  OauthProviderInfo,
  RedirectInfo,
  RedirectResp,
} from './model/oauthProviderModel';

const BASE = '/sys-api/v1/oauth-providers';

export const getOauthProviderList = (params: ListOauthProvidersReq) =>
  requestClient.get<BaseDataResp<GenListOauthProvidersResp>>(BASE, { params });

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

export const oauthLogin = (params: LoginOauthReq) =>
  requestClient.post<BaseDataResp<LoginOauthResp>>(
    '/sys-api/oauth/login',
    params,
  );

export const oauthLoginCallback = (URL: string) =>
  requestClient.get<BaseDataResp<HandleOauthCallbackResp>>(
    `/sys-api/oauth/login/callback${URL}`,
  );
