import type {
  CaptchaResp as GenCaptchaResp,
  SendEmailCaptchaReq,
  SendSmsCaptchaReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

import type { BaseDataResp } from '../model/baseModel';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type CaptchaResp = GenCaptchaResp;

export type GetEmailCaptchaReq = SendEmailCaptchaReq;

export type GetSmsCaptchaReq = SendSmsCaptchaReq;

enum Api {
  GetCaptcha = '/sys-api/captcha',
  SendEmailCaptcha = '/sys-api/captcha/email',
  SendSmsCaptcha = '/sys-api/captcha/sms',
}

/**
 * @description: Get captcha api
 */
export function getCaptcha() {
  return requestClient.get<BaseDataResp<CaptchaResp>>(Api.GetCaptcha);
}

/**
 * @description: Send email captcha
 */
export function getEmailCaptcha(params: GetEmailCaptchaReq) {
  return requestClient.post<BaseDataResp<string>>(Api.SendEmailCaptcha, params);
}

/**
 * @description: Send sms captcha
 */

export function getSmsCaptcha(params: GetSmsCaptchaReq) {
  return requestClient.post<BaseDataResp<string>>(Api.SendSmsCaptcha, params);
}
