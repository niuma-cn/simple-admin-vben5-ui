// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。

import type {
  CaptchaResp as GenCaptchaResp,
  SendEmailCaptchaReq,
  SendSmsCaptchaReq,
} from '#/api/generated/coreComponents';

export type CaptchaResp = GenCaptchaResp;

export type GetEmailCaptchaReq = SendEmailCaptchaReq;

export type GetSmsCaptchaReq = SendSmsCaptchaReq;
