import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type {
  DeletePlatformMenuReq,
  ListPlatformMenusReq,
  MenuInfoPlain,
  MenuPlainListResp,
  RoleMenuResp,
} from './model/menuModel';
import type {
  ListMenusResp,
  ListPlatformMenusResp,
  UpdateMenuReq as GenUpdateMenuReq,
  UpdatePlatformMenuReq as GenUpdatePlatformMenuReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type {
  DeletePlatformMenuReq,
  ListPlatformMenusReq,
  MenuInfoPlain,
  MenuPlainListResp,
  RoleMenuResp,
};

const BASE = '/sys-api/v1/menus';
const PLATFORM_BASE = '/sys-api/v1/platform/menus';

export const getMenuListByRole = () =>
  requestClient.get<BaseDataResp<RoleMenuResp>>('/sys-api/v1/users/me/menus');

export const getMenuList = () =>
  requestClient.get<BaseDataResp<ListMenusResp>>(BASE);

export const createMenu = (params: MenuInfoPlain) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateMenu = (params: GenUpdateMenuReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteMenu = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getPlatformMenuList = (params: ListPlatformMenusReq) =>
  requestClient.get<BaseDataResp<ListPlatformMenusResp>>(PLATFORM_BASE, {
    params,
  });

export const createPlatformMenu = (params: MenuInfoPlain) =>
  requestClient.post<BaseResp>(PLATFORM_BASE, params);

export const updatePlatformMenu = (
  params: GenUpdatePlatformMenuReq & { id: number },
) =>
  requestClient.put<BaseResp>(`${PLATFORM_BASE}/${params.id}`, params);

export const deletePlatformMenu = (params: DeletePlatformMenuReq) =>
  requestClient.post<BaseResp>(`${PLATFORM_BASE}/deletions`, params);
