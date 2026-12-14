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
import type { ApiListResp } from '#/api/sys/model/apiModel';

import type {
  BaseDataResp,
  BaseIDReq,
  BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type ApiAuthorityInfo = GenApiAuthorityInfo;
export type ApiAuthorityReq = GenApiAuthorityReq;
export type ApiAuthorityResp = GenApiAuthorityResp;
export type ApiListReq = GenApiListReq;
export type MenuAuthorityInfo = GenMenuAuthorityInfo;
export type UserSystemRoleInfo = GenUserSystemRoleInfo;
export type UserSystemRolesInfo = GenUserSystemRolesInfo;
export type UserSystemsInfo = GenUserSystemsInfo;

enum Api {
  CreateOrUpdateApiAuthority = '/sys-api/authority/api/create_or_update',
  CreateOrUpdateMenuAuthority = '/sys-api/authority/menu/create_or_update',
  CreateOrUpdateUserSystems = '/sys-api/user/system/create_or_update',
  GetApiList = '/sys-api/api/list',
  GetRoleApiList = '/sys-api/authority/api/role',
  GetRoleMenuList = '/sys-api/authority/menu/role',
  GetUserSystemRoles = '/sys-api/user/system/role/list',
  GetUserSystems = '/sys-api/user/system/list',
  UpdateUserSystemRoles = '/sys-api/user/system/role/create_or_update',
}

/**
 *  author: Ryan Su
 *  @description: this function is used to get api list for authorization
 */

export const getApiList = (params: ApiListReq) => {
  return requestClient.post<BaseDataResp<ApiListResp>>(Api.GetApiList, params);
};

/**
 * @description: Get api authorization list
 */

export const getApiAuthority = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<ApiAuthorityResp>>(
    Api.GetRoleApiList,
    params,
  );
};

/**
 *  author: ryan
 *  @description: create or update api authorization
 */
export const createOrUpdateApiAuthority = (params: ApiAuthorityReq) => {
  return requestClient.post<BaseResp>(Api.CreateOrUpdateApiAuthority, params);
};

/**
 *  author: Ryan Su
 *  @description:
 */

export const createOrUpdateMenuAuthority = (params: MenuAuthorityInfo) => {
  return requestClient.post<BaseResp>(Api.CreateOrUpdateMenuAuthority, params);
};

/**
 *  author: Ryan Su
 *  @description: get role's menu authorization ids
 */

export const getMenuAuthority = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<MenuAuthorityInfo>>(
    Api.GetRoleMenuList,
    params,
  );
};

/**
 * 用户系统授权回显（多系统方案 P6-c）：返回该用户可进的启用系统摘要。
 * id 为用户雪花主键字符串（禁止转 number，避免精度丢失）。
 */
export const getUserSystems = (params: { id: string }) => {
  return requestClient.post<BaseDataResp<UserSystemsInfo>>(
    Api.GetUserSystems,
    params,
  );
};

/**
 * 覆盖式保存用户系统授权（空数组 = 清空全部授权）。
 */
export const createOrUpdateUserSystems = (params: UserSystemsInfo) => {
  return requestClient.post<BaseDataResp<UserSystemsInfo>>(
    Api.CreateOrUpdateUserSystems,
    params,
  );
};

/**
 * 用户系统角色回显（集中代管 P0）：返回用户在各启用系统内的角色。
 */
export const getUserSystemRoles = (params: { id: string }) => {
  return requestClient.post<BaseDataResp<UserSystemRolesInfo>>(
    Api.GetUserSystemRoles,
    params,
  );
};

/**
 * 覆盖式保存用户「系统 + 角色」授权。
 */
export const createOrUpdateUserSystemRoles = (
  params: UserSystemRolesInfo,
) => {
  return requestClient.post<BaseDataResp<UserSystemRolesInfo>>(
    Api.UpdateUserSystemRoles,
    params,
  );
};
