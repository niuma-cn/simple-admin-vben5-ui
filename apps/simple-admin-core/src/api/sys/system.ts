import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseListReq,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

import { type SystemInfo, type SystemListResp } from './model/systemModel';

enum Api {
  CreateSystem = '/sys-api/system/create',
  DeleteSystem = '/sys-api/system/delete',
  GetSystemById = '/sys-api/system',
  GetSystemList = '/sys-api/system/list',
  UpdateSystem = '/sys-api/system/update',
}

/**
 * @description: Get system list（多系统方案 P6-b）
 */
export const getSystemList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<SystemListResp>>(
    Api.GetSystemList,
    params,
  );
};

/**
 *  @description: Create a new system
 */
export const createSystem = (params: SystemInfo) => {
  return requestClient.post<BaseResp>(Api.CreateSystem, params);
};

/**
 *  @description: Update the system
 */
export const updateSystem = (params: SystemInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateSystem, params);
};

/**
 *  @description: Delete system（单条；默认系统与被引用系统由后端拒绝）
 */
export const deleteSystem = (params: BaseIDReq) => {
  return requestClient.post<BaseResp>(Api.DeleteSystem, params);
};

/**
 *  @description: Get system By ID
 */
export const getSystemById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<SystemInfo>>(
    Api.GetSystemById,
    params,
  );
};
