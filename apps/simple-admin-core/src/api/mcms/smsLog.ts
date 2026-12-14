import type {
  SmsLogInfo as SmsLogInfoGen,
  SmsLogListResp as SmsLogListRespGen,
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
export type SmsLogInfo = SmsLogInfoGen & { version: number };

export type SmsLogListResp = SmsLogListRespGen;

enum Api {
  CreateSmsLog = '/sys-api/sms_log/create',
  DeleteSmsLog = '/sys-api/sms_log/delete',
  GetSmsLogById = '/sys-api/sms_log',
  GetSmsLogList = '/sys-api/sms_log/list',
  UpdateSmsLog = '/sys-api/sms_log/update',
}

/**
 * @description: Get sms log list
 */

export const getSmsLogList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<SmsLogListResp>>(
    Api.GetSmsLogList,
    params,
  );
};

/**
 *  @description: Create a new sms log
 */
export const createSmsLog = (params: SmsLogInfo) => {
  return requestClient.post<BaseResp>(Api.CreateSmsLog, params);
};

/**
 *  @description: Update the sms log
 */
export const updateSmsLog = (params: SmsLogInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateSmsLog, params);
};

/**
 *  @description: Delete sms logs
 */
export const deleteSmsLog = (params: BaseUUIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteSmsLog, params);
};

/**
 *  @description: Get sms log By ID
 */
export const getSmsLogById = (params: BaseUUIDReq) => {
  return requestClient.post<BaseDataResp<SmsLogInfo>>(
    Api.GetSmsLogById,
    params,
  );
};
