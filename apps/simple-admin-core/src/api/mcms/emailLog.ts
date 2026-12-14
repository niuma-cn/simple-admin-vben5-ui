import type {
  EmailLogInfo as EmailLogInfoGen,
  EmailLogListResp as EmailLogListRespGen,
} from '#/api/generated/coreComponents';

import {
  type BaseDataResp,
  type BaseListReq,
  type BaseResp,
  type BaseUUIDReq,
  type BaseUUIDsReq,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/desc/core/mcms.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：契约里 version 可选；更新走乐观锁需必填回传，交叉收窄回必填。
export type EmailLogInfo = EmailLogInfoGen & { version: number };

export type EmailLogListResp = EmailLogListRespGen;

enum Api {
  CreateEmailLog = '/sys-api/email_log/create',
  DeleteEmailLog = '/sys-api/email_log/delete',
  GetEmailLogById = '/sys-api/email_log',
  GetEmailLogList = '/sys-api/email_log/list',
  UpdateEmailLog = '/sys-api/email_log/update',
}

/**
 * @description: Get email log list
 */

export const getEmailLogList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<EmailLogListResp>>(
    Api.GetEmailLogList,
    params,
  );
};

/**
 *  @description: Create a new email log
 */
export const createEmailLog = (params: EmailLogInfo) => {
  return requestClient.post<BaseResp>(Api.CreateEmailLog, params);
};

/**
 *  @description: Update the email log
 */
export const updateEmailLog = (params: EmailLogInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateEmailLog, params);
};

/**
 *  @description: Delete email logs
 */
export const deleteEmailLog = (params: BaseUUIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteEmailLog, params);
};

/**
 *  @description: Get email log By ID
 */
export const getEmailLogById = (params: BaseUUIDReq) => {
  return requestClient.post<BaseDataResp<EmailLogInfo>>(
    Api.GetEmailLogById,
    params,
  );
};
