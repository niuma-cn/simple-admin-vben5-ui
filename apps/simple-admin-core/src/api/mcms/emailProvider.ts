import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type {
  EmailProviderInfo as GenEmailProviderInfo,
  ListEmailProvidersReqParams,
  ListEmailProvidersResp as GenEmailProviderListResp,
  UpdateEmailProviderReq as GenUpdateEmailProviderReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type EmailProviderInfo = GenEmailProviderInfo & { version: number };
export type ListEmailProvidersResp = GenEmailProviderListResp;

const BASE = '/sys-api/v1/email-providers';

export const getEmailProviderList = (params: ListEmailProvidersReqParams) =>
  requestClient.get<BaseDataResp<ListEmailProvidersResp>>(BASE, { params });

export const createEmailProvider = (params: EmailProviderInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateEmailProvider = (
  params: GenUpdateEmailProviderReq & { id: number },
) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteEmailProvider = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getEmailProviderById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<EmailProviderInfo>>(`${BASE}/${params.id}`);
