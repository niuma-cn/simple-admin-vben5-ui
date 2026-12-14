import type { RouteMeta } from 'vue-router';

import type { RouteRecordStringComponent } from '@vben-core/typings';

import type { BaseListResp } from '../../model/baseModel';

import type { MenuInfoPlain as GenMenuInfoPlain } from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。

// 手写：纯前端路由视图模型（RouteMeta / component 为组件对象），生成文件无对应类型。
export interface RouteItem {
  id?: number;
  parentId?: number;
  path: string;
  component: any;
  meta: RouteMeta;
  name?: string;
  alias?: string | string[];
  redirect?: string;
  caseSensitive?: boolean;
  children?: RouteItem[];
  permission?: string;
}

/**
 *  author: ryan
 *  @description: Get menu by page
 */
// 手写：前端分页视图模型（RouteItem[]），生成文件无对应类型。
export interface MenuPageResp {
  total: number;
  data: RouteItem[];
}

// 生成类型里 version 可选，视图层按必填消费，故交叉收窄回必填。
export type MenuInfoPlain = GenMenuInfoPlain & {
  version: number;
};

/**
 *  author: ryan
 *  @description: menu list response model
 */
export type MenuPlainListResp = BaseListResp<MenuInfoPlain>;

/**
 * @description: Get menu return value
 */
// 手写：响应被直接当 vben 路由记录消费（access.ts 会改写 meta/type），与生成的 MenuRoute 结构不同。
export type RoleMenuResp = BaseListResp<RouteRecordStringComponent>;
