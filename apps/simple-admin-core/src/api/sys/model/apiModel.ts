import type { BaseListResp } from '../../model/baseModel';

import type { ApiInfo as GenApiInfo } from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 生成类型里这些字段可选，视图层按必填消费，故交叉收窄回必填。
export type ApiInfo = GenApiInfo & {
  group: string;
  isRequired: boolean;
  method: string;
  path: string;
  serviceName: string;
  version: number;
};

/**
 *  @description: Api list response
 */

export type ApiListResp = BaseListResp<ApiInfo>;
