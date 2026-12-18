import type { RouteMeta } from 'vue-router';

import type { BaseListResp } from '../../model/baseModel';

import type {
  MenuInfoPlain as GenMenuInfoPlain,
  MenuRoute as GenMenuRoute,
  MenuMeta as GenMenuMeta,
  ListPlatformMenusReqParams,
  DeletePlatformMenuReq as GenDeletePlatformMenuReq,
} from '#/api/generated/coreComponents';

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

export interface MenuPageResp {
  total: number;
  data: RouteItem[];
}

export type MenuInfoPlain = GenMenuInfoPlain & {
  version: number;
};

export type MenuPlainListResp = BaseListResp<MenuInfoPlain>;

export type RoleMenuRoute = GenMenuRoute & {
  type?: string;
  meta: GenMenuMeta & RouteMeta;
};

export type RoleMenuResp = BaseListResp<RoleMenuRoute>;

export type ListPlatformMenusReq = ListPlatformMenusReqParams & {
  page?: number;
  pageSize?: number;
};
export type DeletePlatformMenuReq = GenDeletePlatformMenuReq;
