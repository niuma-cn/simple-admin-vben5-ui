import type {
  EmailProviderInfo as EmailProviderInfoGen,
  EmailProviderListResp as EmailProviderListRespGen,
} from '#/api/generated/coreComponents';

import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/desc/core/mcms.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：契约里 version 可选；更新走乐观锁需必填回传，交叉收窄回必填。
export type EmailProviderInfo = EmailProviderInfoGen & { version: number };

export type EmailProviderListResp = EmailProviderListRespGen;

enum Api {
  CreateEmailProvider = '/sys-api/email_provider/create',
  DeleteEmailProvider = '/sys-api/email_provider/delete',
  GetEmailProviderById = '/sys-api/email_provider',
  GetEmailProviderList = '/sys-api/email_provider/list',
  UpdateEmailProvider = '/sys-api/email_provider/update',
}

/**
 * @description: Get email provider list
 */

export const getEmailProviderList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<EmailProviderListResp>>(
    Api.GetEmailProviderList,
    params,
  );
};

/**
 *  @description: Create a new email provider
 */
export const createEmailProvider = (params: EmailProviderInfo) => {
  return requestClient.post<BaseResp>(Api.CreateEmailProvider, params);
};

/**
 *  @description: Update the email provider
 */
export const updateEmailProvider = (params: EmailProviderInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateEmailProvider, params);
};

/**
 *  @description: Delete email providers
 */
export const deleteEmailProvider = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteEmailProvider, params);
};

/**
 *  @description: Get email provider By ID
 */
export const getEmailProviderById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<EmailProviderInfo>>(
    Api.GetEmailProviderById,
    params,
  );
};
