import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

import {
  type MenuInfoPlain,
  type MenuPlainListResp,
  type RouteItem,
  type RoleMenuResp,
} from './model/menuModel';

enum Api {
  CreateMenu = '/sys-api/menu/create',
  DeleteMenu = '/sys-api/menu/delete',
  GetMenuById = '/sys-api/menu',
  GetMenuList = '/sys-api/menu/list',
  GetMenuListByRole = '/sys-api/menu/role/list',
  UpdateMenu = '/sys-api/menu/update',
}

/** Core 菜单树节点 */
interface CoreMenuInfo {
  id: number;
  parentID?: number;
  moduleCode?: string;
  name: string;
  nameEn?: string;
  path: string;
  component?: string;
  icon?: string;
  hideInMenu?: number;
  type?: number;
  order?: number;
  children?: CoreMenuInfo[];
}

/** Core 菜单接口返回结构 */
interface CoreMenuIndexResp {
  list: CoreMenuInfo[];
}

/** Core 菜单接口地址 */
enum CoreApi {
  MenuIndex = '/system/user/self/menu/index',
}

/** Core 页面组件到当前前端页面的映射 */
const coreComponentMap: Record<string, string> = {
  '@/pages/system-manage/user-manage/index.vue': '/sys/user/index.vue',
  '@/pages/system-manage/department-manage/index.vue':
    '/sys/department/index.vue',
  '@/pages/system-manage/role-manage/index.vue': '/sys/role/index.vue',
  '@/pages/tenant-manage/dict/index.vue': '/sys/dictionary/index.vue',
};

/** 未适配页面的占位组件 */
const unsupportedComponent = '/_core/fallback/coming-soon.vue';

/** 将 Core 菜单树映射为 Vben 动态路由 */
function mapCoreMenu(menu: CoreMenuInfo, isRoot = false): RouteItem {
  // Core 根菜单 path 以 / 开头，子菜单 path 为相对路径，直接保留层级关系。
  const path =
    isRoot && !menu.path.startsWith('/') ? `/${menu.path || ''}` : menu.path;
  const children = (menu.children || []).map((child) =>
    mapCoreMenu(child),
  );
  const component =
    children.length > 0
      ? 'BasicLayout'
      : (coreComponentMap[menu.component || ''] || unsupportedComponent);
  return {
    id: menu.id,
    parentId: menu.parentID,
    path,
    component,
    name: `CoreMenu_${menu.id}`,
    meta: {
      title: menu.name,
      icon: menu.icon,
      order: menu.order,
      hideInMenu: menu.hideInMenu === 1,
      keepAlive: true,
    },
    children,
  };
}

/**
 * 获取 Core 平台菜单并转换为当前前端的动态路由结构。
 * 当前仅映射已适配的系统管理页面，其余页面使用占位组件。
 */
export const getCoreMenuList = async () => {
  const resp = await requestClient.post<BaseDataResp<CoreMenuIndexResp>>(
    CoreApi.MenuIndex,
    { moduleCode: 'systemManage' },
  );
  if (resp.code !== 0) {
    throw new Error(resp.msg);
  }
  const dashboard: RouteItem = {
    id: 0,
    name: 'CoreDashboard',
    path: '/dashboard',
    component: '/dashboard/workbench/index.vue',
    meta: {
      title: '首页',
      icon: 'lucide:layout-dashboard',
      order: -10,
      affixTab: true,
      keepAlive: true,
    },
  };
  return [
    dashboard,
    ...(resp.data?.list || []).map((menu) => mapCoreMenu(menu, true)),
  ];
};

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
