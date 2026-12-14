import type {
  MenuInfoPlain,
  MenuPlainListResp,
  RoleMenuResp,
} from './model/menuModel';

import type {
  PlatformMenuDeleteReq as GenPlatformMenuDeleteReq,
  PlatformMenuListReq as GenPlatformMenuListReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDReq, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

enum Api {
  CreateMenu = '/sys-api/menu/create',
  DeleteMenu = '/sys-api/menu/delete',
  GetMenuById = '/sys-api/menu',
  GetMenuList = '/sys-api/menu/list',
  GetMenuListByRole = '/sys-api/menu/role/list',
  PlatformCreateMenu = '/sys-api/platform/menu/create',
  PlatformDeleteMenu = '/sys-api/platform/menu/delete',
  PlatformMenuList = '/sys-api/platform/menu/list',
  PlatformUpdateMenu = '/sys-api/platform/menu/update',
  UpdateMenu = '/sys-api/menu/update',
}

/**
 * @description: Get user menu list by role id
 */

export const getMenuListByRole = () => {
  return requestClient.get<BaseDataResp<RoleMenuResp>>(Api.GetMenuListByRole);
};

/**
 * @description: Get menu list
 */

export const getMenuList = () => {
  return requestClient.get<BaseDataResp<MenuPlainListResp>>(Api.GetMenuList);
};

/**
 *  @description: Create a new menu
 */
export const createMenu = (params: MenuInfoPlain) => {
  return requestClient.post<BaseResp>(Api.CreateMenu, params);
};

/**
 *  @description: Update the menu
 */
export const updateMenu = (params: MenuInfoPlain) => {
  return requestClient.post<BaseResp>(Api.UpdateMenu, params);
};

/**
 *  @description: Delete menus
 */
export const deleteMenu = (params: BaseIDReq) => {
  return requestClient.post<BaseResp>(Api.DeleteMenu, params);
};

/**
 *  @description: Get menu By ID
 */
export const getMenuById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<MenuInfoPlain>>(
    Api.GetMenuById,
    params,
  );
};

// ============ 平台菜单管理（跨系统，仅主系统超管可用）============
// 后端仅把 /platform/% 的 casbin 策略授予主系统超管角色（seed §6.1.1 拆分授予），
// 子系统超管调用 → 109904。菜单即代码（deploy/seed.sql 为权威）：平台编辑属热修，
// 落库后需回写 seed。

// 平台菜单管理请求体；类型真源是 service/core/api/core.api。
export type PlatformMenuListReq = GenPlatformMenuListReq;

export type PlatformMenuDeleteReq = GenPlatformMenuDeleteReq;

export const getPlatformMenuList = (params: PlatformMenuListReq) => {
  return requestClient.post<BaseDataResp<MenuPlainListResp>>(
    Api.PlatformMenuList,
    params,
  );
};

export const createPlatformMenu = (params: MenuInfoPlain) => {
  return requestClient.post<BaseResp>(Api.PlatformCreateMenu, params);
};

export const updatePlatformMenu = (params: MenuInfoPlain) => {
  return requestClient.post<BaseResp>(Api.PlatformUpdateMenu, params);
};

export const deletePlatformMenu = (params: PlatformMenuDeleteReq) => {
  return requestClient.post<BaseResp>(Api.PlatformDeleteMenu, params);
};
