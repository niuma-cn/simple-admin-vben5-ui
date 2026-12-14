/**
 *  author: Ryan Su
 *  @description:
 */

import type {
  ApiAuthorityInfo as GenApiAuthorityInfo,
  ApiAuthorityReq as GenApiAuthorityReq,
  ApiAuthorityResp as GenApiAuthorityResp,
  ApiListReq as GenApiListReq,
  MenuAuthorityInfo as GenMenuAuthorityInfo,
  UserSystemRoleInfo as GenUserSystemRoleInfo,
  UserSystemRolesInfo as GenUserSystemRolesInfo,
  UserSystemsInfo as GenUserSystemsInfo,
} from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。

export type MenuAuthorityInfo = GenMenuAuthorityInfo;

/**
 *  author: Ryan Su
 *  @description: this interface is used to get the api list for authorization
 */

export type ApiListReq = GenApiListReq;

export type ApiAuthorityInfo = GenApiAuthorityInfo;

/**
 *  author: Ryan Su
 *  @description:
 */

export type ApiAuthorityReq = GenApiAuthorityReq;

export type ApiAuthorityResp = GenApiAuthorityResp;

/**
 * 用户系统授权（多系统方案 §4.7）：覆盖式，空数组 = 清空全部授权。
 * id 为用户雪花主键字符串（超出 JS 安全整数范围，禁止转 number）。
 */
export type UserSystemsInfo = GenUserSystemsInfo;

/**
 * 用户在某系统内的角色（集中代管 P0）：覆盖式，未出现的系统视为移除准入。
 */
export type UserSystemRoleInfo = GenUserSystemRoleInfo;

export type UserSystemRolesInfo = GenUserSystemRolesInfo;
