import type { BaseDataResp, BaseIDsReq, BaseResp, BaseUUIDReq } from '#/api/model/baseModel';
import type {
  EmailLogInfo as GenEmailLogInfo,
  ListEmailLogsReqParams,
  ListEmailLogsResp as EmailLogListRespGen,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type EmailLogInfo = GenEmailLogInfo & { version: number };
export type ListEmailLogsResp = EmailLogListRespGen;

const BASE = '/sys-api/v1/email-logs';

export const getEmailLogList = (params: ListEmailLogsReqParams) =>
  requestClient.get<BaseDataResp<ListEmailLogsResp>>(BASE, { params });

export const deleteEmailLog = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getEmailLogById = (params: BaseUUIDReq) =>
  requestClient.get<BaseDataResp<EmailLogInfo>>(`${BASE}/${params.id}`);
