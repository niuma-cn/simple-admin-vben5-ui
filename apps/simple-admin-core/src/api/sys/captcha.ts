import { requestClient } from '#/api/request';

import { type BaseDataResp } from '../model/baseModel';
import {
  type CaptchaResp,
  type GetEmailCaptchaReq,
  type GetSmsCaptchaReq,
} from './model/captcha';

enum Api {
  GetCaptcha = '/sys-api/captcha',
  SendEmailCaptcha = '/sys-api/captcha/email',
  SendSmsCaptcha = '/sys-api/captcha/sms',
}

/** Core 平台验证码接口 */
enum CoreApi {
  GetCaptcha = '/system/user/self/captcha',
}

/** Core 图片验证码响应 */
interface CoreCaptchaResp {
  codeID: string;
  url: string;
  expire: number;
}

/**
 * @description: Get captcha api
 */
export async function getCaptcha() {
  const resp = await requestClient.post<BaseDataResp<CoreCaptchaResp>>(
    CoreApi.GetCaptcha,
    { type: 'image', use: 'login' },
  );
  if (resp.code !== 0) {
    throw new Error(resp.msg);
  }
  return {
    code: 0,
    msg: resp.msg,
    data: {
      captchaId: resp.data.codeID,
      imgPath: resp.data.url,
    },
  } as BaseDataResp<CaptchaResp>;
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
