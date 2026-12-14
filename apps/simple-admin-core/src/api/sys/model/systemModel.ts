import type { BaseListResp } from '../../model/baseModel';

import type { SystemInfo as GenSystemInfo } from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 生成类型里 version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type SystemInfo = GenSystemInfo & {
  version: number;
};

/**
 *  @description: System list response
 */
export type SystemListResp = BaseListResp<SystemInfo>;
