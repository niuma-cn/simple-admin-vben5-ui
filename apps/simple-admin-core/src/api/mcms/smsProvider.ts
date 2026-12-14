import type {
  SmsProviderInfo as SmsProviderInfoGen,
  SmsProviderListResp as SmsProviderListRespGen,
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
export type SmsProviderInfo = SmsProviderInfoGen & { version: number };

export type SmsProviderListResp = SmsProviderListRespGen;

enum Api {
  CreateSmsProvider = '/sys-api/sms_provider/create',
  DeleteSmsProvider = '/sys-api/sms_provider/delete',
  GetSmsProviderById = '/sys-api/sms_provider',
  GetSmsProviderList = '/sys-api/sms_provider/list',
  UpdateSmsProvider = '/sys-api/sms_provider/update',
}

/**
 * @description: Get sms provider list
 */

export const getSmsProviderList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<SmsProviderListResp>>(
    Api.GetSmsProviderList,
    params,
  );
};

/**
 *  @description: Create a new sms provider
 */
export const createSmsProvider = (params: SmsProviderInfo) => {
  return requestClient.post<BaseResp>(Api.CreateSmsProvider, params);
};

/**
 *  @description: Update the sms provider
 */
export const updateSmsProvider = (params: SmsProviderInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateSmsProvider, params);
};

/**
 *  @description: Delete sms providers
 */
export const deleteSmsProvider = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteSmsProvider, params);
};

/**
 *  @description: Get sms provider By ID
 */
export const getSmsProviderById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<SmsProviderInfo>>(
    Api.GetSmsProviderById,
    params,
  );
};
