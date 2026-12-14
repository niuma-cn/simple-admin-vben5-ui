import type { BaseListResp } from '../../model/baseModel';

import type { DictionaryDetailInfo as GenDictionaryDetailInfo } from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 生成类型里 version 可选，视图层按必填消费，故交叉收窄回必填。
export type DictionaryDetailInfo = GenDictionaryDetailInfo & {
  version: number;
};

/**
 *  @description: DictionaryDetail list response
 */

export type DictionaryDetailListResp = BaseListResp<DictionaryDetailInfo>;

/**
 *  @description: Dictionary name request
 */

// 本地：生成类型为空对象（name 是 path 参数，不进 body），这里是前端组装 path 用的入参。
export interface DictionaryNameReq {
  name: string;
}
