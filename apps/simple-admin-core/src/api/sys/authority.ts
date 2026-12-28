import {
  type BaseDataResp,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

/** Core 租户应用信息 */
export interface CoreTenantApp {
  id?: number | string;
  code: string;
  name?: string;
}

/** Core 应用模块信息 */
export interface CoreTenantModule {
  id?: number | string;
  code: string;
  name?: string;
}

/** Core 租户应用菜单 */
export interface CoreTenantMenu {
  id: number;
  parentID?: number;
  name?: string;
  path?: string;
  children?: CoreTenantMenu[] | null;
}

/** Core 接口权限项 */
export interface CoreAccessInfo {
  id?: number;
  code?: string;
  module?: string;
  group?: string;
  name?: string;
  desc?: string;
  children?: CoreAccessInfo[];
}

/** Core 接口权限分组 */
export interface CoreAccessGroup {
  id?: string;
  code?: string;
  name?: string;
  children?: CoreAccessInfo[];
}

/** Core 接口权限模块 */
export interface CoreAccessModule {
  id?: string;
  code?: string;
  name?: string;
  children?: CoreAccessGroup[];
}

/** Core 接口权限树响应 */
export interface CoreAccessTreeResp {
  list?: CoreAccessModule[] | null;
}

/** Core 角色菜单列表 */
export interface CoreRoleMenuIdsResp {
  menuIDs?: number[] | null;
}

/** Core 角色权限码列表 */
export interface CoreRoleAccessCodesResp {
  accessCodes?: string[] | null;
}

/** Core 角色菜单查询参数 */
export interface CoreRoleMenuReq {
  id: number;
  appCode: string;
  moduleCode: string;
}

/** Core 角色菜单更新参数 */
export interface CoreRoleMenuUpdateReq extends CoreRoleMenuReq {
  menuIDs: number[];
}

/** 获取租户应用列表 */
export async function getTenantApps(): Promise<CoreTenantApp[]> {
  const resp = await requestClient.post<BaseDataResp<{ list?: CoreTenantApp[] }>>(
    '/system/tenant/app/index',
    { page: { page: 1, size: 1000 } },
  );
  return resp.data?.list ?? [];
}

/** 获取指定应用绑定的模块列表 */
export async function getTenantModules(
  appCode: string,
): Promise<CoreTenantModule[]> {
  const resp = await requestClient.post<BaseDataResp<{ list?: CoreTenantModule[] }>>(
    '/system/tenant/app/module/index',
    { appCode, page: { page: 1, size: 1000 } },
  );
  return resp.data?.list ?? [];
}

/** 获取租户应用菜单树 */
export async function getTenantMenuTree(
  appCode: string,
  moduleCode: string,
): Promise<CoreTenantMenu[]> {
  const resp = await requestClient.post<BaseDataResp<{ list?: CoreTenantMenu[] }>>(
    '/system/tenant/app/menu/index',
    { appCode, moduleCode, isRetTree: true },
  );
  return resp.data?.list ?? [];
}

/** 获取角色在指定应用模块下的菜单 ID */
export async function getRoleMenuIds(
  params: CoreRoleMenuReq,
): Promise<number[]> {
  const resp = await requestClient.post<BaseDataResp<CoreRoleMenuIdsResp>>(
    '/system/role/menu/index',
    params,
  );
  return resp.data?.menuIDs ?? [];
}

/** 更新角色在指定应用模块下的菜单 ID */
export function updateRoleMenuIds(
  params: CoreRoleMenuUpdateReq,
): Promise<BaseResp> {
  return requestClient.post<BaseResp>('/system/role/menu/multi-update', params);
}

/** 获取角色的接口权限码 */
export async function getRoleAccessCodes(roleId: number): Promise<string[]> {
  const resp = await requestClient.post<
    BaseDataResp<CoreRoleAccessCodesResp>
  >('/system/role/access/index', { id: roleId });
  return resp.data?.accessCodes ?? [];
}

/** 更新角色的接口权限码 */
export function updateRoleAccessCodes(
  roleId: number,
  accessCodes: string[],
): Promise<BaseResp> {
  return requestClient.post<BaseResp>('/system/role/access/multi-update', {
    id: roleId,
    accessCodes,
  });
}

/** 获取 Core 接口权限树 */
export async function getAccessTree(): Promise<CoreAccessModule[]> {
  const resp = await requestClient.post<BaseDataResp<CoreAccessTreeResp>>(
    '/system/access/info/tree',
    {},
  );
  return resp.data?.list ?? [];
}
