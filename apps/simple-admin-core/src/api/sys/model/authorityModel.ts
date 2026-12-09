/**
 *  author: Ryan Su
 *  @description:
 */

import { type BaseListResp } from '../../model/baseModel';

export interface MenuAuthorityInfo {
  roleId: number;
  menuIds: number[];
}

/**
 *  author: Ryan Su
 *  @description: this interface is used to get the api list for authorization
 */

export interface ApiListReq {
  page: number;
  pageSize: number;
  path?: string;
  group?: string;
  description?: string;
  method?: string;
}

export interface ApiAuthorityInfo {
  path: string;
  method: string;
}

/**
 *  author: Ryan Su
 *  @description:
 */

export interface ApiAuthorityReq {
  roleId: number;
  data: ApiAuthorityInfo[];
}

export type ApiAuthorityResp = BaseListResp<ApiAuthorityInfo>;

/**
 * 用户系统授权（多系统方案 §4.7）：覆盖式，空数组 = 清空全部授权。
 * id 为用户雪花主键字符串（超出 JS 安全整数范围，禁止转 number）。
 */
export interface UserSystemsInfo {
  id: string;
  systemIds: number[];
}

/**
 * 用户在某系统内的角色（集中代管 P0）：覆盖式，未出现的系统视为移除准入。
 */
export interface UserSystemRoleInfo {
  systemId: number;
  roleIds: number[];
}

export interface UserSystemRolesInfo {
  id: string;
  grants: UserSystemRoleInfo[];
}
