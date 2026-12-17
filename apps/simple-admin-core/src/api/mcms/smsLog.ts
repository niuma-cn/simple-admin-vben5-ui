import type { BaseDataResp, BaseIDsReq, BaseResp, BaseUUIDReq } from '#/api/model/baseModel';
import type {
  SmsLogInfo as GenSmsLogInfo,
  ListSmsLogsReqParams,
  ListSmsLogsResp as SmsLogListRespGen,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type SmsLogInfo = GenSmsLogInfo & { version: number };
export type ListSmsLogsResp = SmsLogListRespGen;

const BASE = '/sys-api/v1/sms-logs';

export const getSmsLogList = (params: ListSmsLogsReqParams) =>
  requestClient.get<BaseDataResp<ListSmsLogsResp>>(BASE, { params });

export const deleteSmsLog = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getSmsLogById = (params: BaseUUIDReq) =>
  requestClient.get<BaseDataResp<SmsLogInfo>>(`${BASE}/${params.id}`);
