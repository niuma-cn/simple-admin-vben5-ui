import type { BaseResp } from '#/api/model/baseModel';
import type {
  SendEmailReq as SendEmailReqGen,
  SendSmsReq as SendSmsReqGen,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type SendEmailReq = SendEmailReqGen;
export type SendSmsReq = SendSmsReqGen;

export const sendEmail = (params: SendEmailReq) =>
  requestClient.post<BaseResp>('/sys-api/v1/email/messages', params);

export const sendSms = (params: SendSmsReq) =>
  requestClient.post<BaseResp>('/sys-api/v1/sms/messages', params);
