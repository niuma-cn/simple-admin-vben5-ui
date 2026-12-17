import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type {
  SmsProviderInfo as GenSmsProviderInfo,
  ListSmsProvidersReqParams,
  ListSmsProvidersResp as GenSmsProviderListResp,
  UpdateSmsProviderReq as GenUpdateSmsProviderReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type SmsProviderInfo = GenSmsProviderInfo & { version: number };
export type ListSmsProvidersResp = GenSmsProviderListResp;

const BASE = '/sys-api/v1/sms-providers';

export const getSmsProviderList = (params: ListSmsProvidersReqParams) =>
  requestClient.get<BaseDataResp<ListSmsProvidersResp>>(BASE, { params });

export const createSmsProvider = (params: SmsProviderInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateSmsProvider = (
  params: GenUpdateSmsProviderReq & { id: number },
) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteSmsProvider = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getSmsProviderById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<SmsProviderInfo>>(`${BASE}/${params.id}`);
