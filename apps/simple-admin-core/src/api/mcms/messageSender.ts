import type {
  SendEmailReq as SendEmailReqGen,
  SendSmsReq as SendSmsReqGen,
} from '#/api/generated/coreComponents';

import { type BaseResp } from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/desc/core/mcms.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type SendEmailReq = SendEmailReqGen;
export type SendSmsReq = SendSmsReqGen;

enum Api {
  SendEmail = '/sys-api/email/send',
  SendSms = '/sys-api/sms/send',
}

/**
 * @description: Send Email
 */

export const sendEmail = (params: SendEmailReq) => {
  return requestClient.post<BaseResp>(Api.SendEmail, params);
};

/**
 * @description: Send Sms
 */

export const sendSms = (params: SendSmsReq) => {
  return requestClient.post<BaseResp>(Api.SendSms, params);
};
