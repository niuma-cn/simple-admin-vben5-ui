import type { ApiInfo, ApiListResp } from './model/apiModel';

import type {
  PlatformApiDeleteReq as GenPlatformApiDeleteReq,
  PlatformApiListReq as GenPlatformApiListReq,
} from '#/api/generated/coreComponents';
import type {
  BaseDataResp,
  BaseIDReq,
  BaseIDsReq,
  BaseListReq,
  BaseResp,
} from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

enum Api {
  CreateApi = '/sys-api/api/create',
  DeleteApi = '/sys-api/api/delete',
  GetApiById = '/sys-api/api',
  GetApiList = '/sys-api/api/list',
  PlatformApiCreate = '/sys-api/platform/api/create',
  PlatformApiDelete = '/sys-api/platform/api/delete',
  PlatformApiList = '/sys-api/platform/api/list',
  PlatformApiUpdate = '/sys-api/platform/api/update',
  UpdateApi = '/sys-api/api/update',
}

// 平台接口管理请求体；类型真源是 service/core/api/core.api。
export type PlatformApiListReq = GenPlatformApiListReq;

export type PlatformApiDeleteReq = GenPlatformApiDeleteReq;

/**
 * @description: Get api list
 */

export const getApiList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<ApiListResp>>(Api.GetApiList, params);
};

/**
 *  @description: Create a new api
 */
export const createApi = (params: ApiInfo) => {
  return requestClient.post<BaseResp>(Api.CreateApi, params);
};

/**
 *  @description: Update the api
 */
export const updateApi = (params: ApiInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateApi, params);
};

/**
 *  @description: Delete apis
 */
export const deleteApi = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteApi, params);
};

/**
 *  @description: Get api By ID
 */
export const getApiById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<ApiInfo>>(Api.GetApiById, params);
};

// ============ 平台接口管理（跨系统，仅主系统超管可用）============

export const getPlatformApiList = (params: PlatformApiListReq) => {
  return requestClient.post<BaseDataResp<ApiListResp>>(
    Api.PlatformApiList,
    params,
  );
};

export const createPlatformApi = (params: ApiInfo) => {
  return requestClient.post<BaseResp>(Api.PlatformApiCreate, params);
};

export const updatePlatformApi = (params: ApiInfo) => {
  return requestClient.post<BaseResp>(Api.PlatformApiUpdate, params);
};

export const deletePlatformApi = (params: PlatformApiDeleteReq) => {
  return requestClient.post<BaseResp>(Api.PlatformApiDelete, params);
};
