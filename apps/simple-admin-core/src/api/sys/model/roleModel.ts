import type { BaseListResp } from '../../model/baseModel';

import type { RoleInfo as GenRoleInfo } from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 手写的 defaultRouter 契约已无此字段（角色不再有默认路由），故随生成类型移除；
// version 生成可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type RoleInfo = GenRoleInfo & {
  version: number;
};

/**
 *  @description: Role list response
 */

export type RoleListResp = BaseListResp<RoleInfo>;
