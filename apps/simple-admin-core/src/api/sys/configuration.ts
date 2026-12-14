import type {
  ConfigurationInfo as GenConfigurationInfo,
  ConfigurationListReq as GenConfigurationListReq,
} from '#/api/generated/coreComponents';

import type {
  BaseDataResp,
  BaseIDReq,
  BaseIDsReq,
  BaseListResp,
  BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：契约里 version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type ConfigurationInfo = GenConfigurationInfo & {
  version: number;
};

export type ConfigurationListResp = BaseListResp<ConfigurationInfo>;

export type ConfigurationListReq = GenConfigurationListReq;

enum Api {
  CreateConfiguration = '/sys-api/configuration/create',
  DeleteConfiguration = '/sys-api/configuration/delete',
  GetConfigurationById = '/sys-api/configuration',
  GetConfigurationList = '/sys-api/configuration/list',
  GetPublicSystemConfigurationList = '/sys-api/configuration/system/list',
  UpdateConfiguration = '/sys-api/configuration/update',
}

/**
 * @description: Get configuration list
 */

export const getConfigurationList = (params: ConfigurationListReq) => {
  return requestClient.post<BaseDataResp<ConfigurationListResp>>(
    Api.GetConfigurationList,
    params,
  );
};

/**
 * @description: Get public system configuration list
 */

export const getPublicSystemConfigurationList = () => {
  return requestClient.get<BaseDataResp<ConfigurationListResp>>(
    Api.GetPublicSystemConfigurationList,
  );
};

/**
 *  @description: Create a new configuration
 */
export const createConfiguration = (params: ConfigurationInfo) => {
  return requestClient.post<BaseResp>(Api.CreateConfiguration, params);
};

/**
 *  @description: Update the configuration
 */
export const updateConfiguration = (params: ConfigurationInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateConfiguration, params);
};

/**
 *  @description: Delete configurations
 */
export const deleteConfiguration = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteConfiguration, params);
};

/**
 *  @description: Get configuration By ID
 */
export const getConfigurationById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<ConfigurationInfo>>(
    Api.GetConfigurationById,
    params,
  );
};
