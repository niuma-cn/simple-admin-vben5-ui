import type {
  GetCaptchaResp as GenCaptchaResp,
  SendEmailCaptchaReq,
  SendSmsCaptchaReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type GetCaptchaResp = GenCaptchaResp;
export type GetEmailCaptchaReq = SendEmailCaptchaReq;
export type GetSmsCaptchaReq = SendSmsCaptchaReq;

const BASE = '/sys-api/v1';

export function getCaptcha() {
  return requestClient.get<BaseDataResp<GetCaptchaResp>>(`${BASE}/captcha`);
}

export function getEmailCaptcha(params: GetEmailCaptchaReq) {
  return requestClient.post<BaseDataResp<string>>(`${BASE}/captchas/email`, params);
}

export function getSmsCaptcha(params: GetSmsCaptchaReq) {
  return requestClient.post<BaseDataResp<string>>(`${BASE}/captchas/sms`, params);
}
