import type { RoleInfo, RoleListResp } from './model/roleModel';

import type {
  PlatformRoleDeleteReq as GenPlatformRoleDeleteReq,
  PlatformRoleListReq as GenPlatformRoleListReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDReq, BaseIDsReq, BaseListReq, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

enum Api {
  CreateRole = '/sys-api/role/create',
  DeleteRole = '/sys-api/role/delete',
  GetRoleById = '/sys-api/role',
  GetRoleList = '/sys-api/role/list',
  PlatformCreateRole = '/sys-api/platform/role/create',
  PlatformDeleteRole = '/sys-api/platform/role/delete',
  PlatformRoleList = '/sys-api/platform/role/list',
  PlatformUpdateRole = '/sys-api/platform/role/update',
  UpdateRole = '/sys-api/role/update',
}

export type PlatformRoleListReq = GenPlatformRoleListReq;

export type PlatformRoleDeleteReq = GenPlatformRoleDeleteReq;

/**
 * @description: Get role list
 */

export const getRoleList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<RoleListResp>>(
    Api.GetRoleList,
    params,
  );
};

/**
 *  @description: Create a new role
 */
export const createRole = (params: RoleInfo) => {
  return requestClient.post<BaseResp>(Api.CreateRole, params);
};

/**
 *  @description: Update the role
 */
export const updateRole = (params: RoleInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateRole, params);
};

/**
 *  @description: Delete roles
 */
export const deleteRole = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteRole, params);
};

/**
 *  @description: Get role By ID
 */
export const getRoleById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<RoleInfo>>(Api.GetRoleById, params);
};

// ============ 平台角色管理（跨系统，仅主系统超管可用）============
// 后端仅把 /platform/% 的 casbin 策略授予主系统超管角色（seed §6.1.1 拆分授予），
// 子系统超管调用 → 109904。语境路由 /role/* 语义不变。

export const getPlatformRoleList = (params: PlatformRoleListReq) => {
  return requestClient.post<BaseDataResp<RoleListResp>>(
    Api.PlatformRoleList,
    params,
  );
};

export const createPlatformRole = (params: RoleInfo) => {
  return requestClient.post<BaseResp>(Api.PlatformCreateRole, params);
};

export const updatePlatformRole = (params: RoleInfo) => {
  return requestClient.post<BaseResp>(Api.PlatformUpdateRole, params);
};

export const deletePlatformRole = (params: PlatformRoleDeleteReq) => {
  return requestClient.post<BaseResp>(Api.PlatformDeleteRole, params);
};
