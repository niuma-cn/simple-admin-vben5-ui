import type {
  SendEmailReq as GenSendEmailReq,
  SendSmsReq as GenSendSmsReq,
} from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/desc/core/mcms.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type SendEmailReq = GenSendEmailReq;

export type SendSmsReq = GenSendSmsReq;
