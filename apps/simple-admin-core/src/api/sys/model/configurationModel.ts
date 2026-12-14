import type { BaseListResp } from '../../model/baseModel';

import type {
  ConfigurationInfo as GenConfigurationInfo,
  ConfigurationListReq as GenConfigurationListReq,
} from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 生成类型里 version 可选，视图层按必填消费，故交叉收窄回必填。
export type ConfigurationInfo = GenConfigurationInfo & {
  version: number;
};

/**
 *  @description: Configuration list response
 */

export type ConfigurationListResp = BaseListResp<ConfigurationInfo>;

export type ConfigurationListReq = GenConfigurationListReq;
