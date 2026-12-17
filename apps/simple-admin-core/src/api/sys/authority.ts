import type { BaseDataResp, BaseResp } from '#/api/model/baseModel';
import type {
  ApiAuthorityInfo,
  CreateOrUpdateApiAuthorityReq,
  CreateOrUpdateMenuAuthorityReq,
  GetApiAuthorityReq,
  GetApiAuthorityResp,
  GetMenuAuthorityResp,
  ListApisReq,
  ListUserSystemRolesResp,
  ListUserSystemsResp,
  UserSystemRoleInfo,
  UpdateUserSystemRoleResp,
} from './model/authorityModel';
import type { ListApisResp as GenListApisResp } from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type {
  ApiAuthorityInfo,
  CreateOrUpdateApiAuthorityReq,
  CreateOrUpdateMenuAuthorityReq,
  GetApiAuthorityReq,
  GetApiAuthorityResp,
  GetMenuAuthorityResp,
  ListApisReq,
  ListUserSystemRolesResp,
  ListUserSystemsResp,
  UserSystemRoleInfo,
  UpdateUserSystemRoleResp,
};

const BASE = '/sys-api/v1';

export const getApiList = (params: ListApisReq) =>
  requestClient.get<BaseDataResp<GenListApisResp>>(`${BASE}/apis`, { params });

export const getApiAuthority = (params: GetApiAuthorityReq) =>
  requestClient.get<BaseDataResp<GetApiAuthorityResp>>(
    `${BASE}/roles/${params.id}/apis`,
  );

export const createOrUpdateApiAuthority = (
  params: CreateOrUpdateApiAuthorityReq,
) =>
  requestClient.put<BaseResp>(`${BASE}/roles/${params.roleId}/apis`, {
    data: params.data,
    version: params.version,
  });

export const createOrUpdateMenuAuthority = (
  params: CreateOrUpdateMenuAuthorityReq,
) =>
  requestClient.put<BaseResp>(`${BASE}/roles/${params.roleId}/menus`, {
    menuIds: params.menuIds,
    version: params.version,
  });

export const getMenuAuthority = (params: { id: number }) =>
  requestClient.get<BaseDataResp<GetMenuAuthorityResp>>(
    `${BASE}/roles/${params.id}/menus`,
  );

export const getUserSystems = (params: { id: string }) =>
  requestClient.get<BaseDataResp<ListUserSystemsResp>>(
    `${BASE}/users/${params.id}/systems`,
  );

export const createOrUpdateUserSystems = (
  params: Omit<ListUserSystemsResp, 'id'> & { id: string },
) =>
  requestClient.put<BaseResp>(`${BASE}/users/${params.id}/systems`, {
    systemIds: params.systemIds,
    version: params.version,
  });

export const getUserSystemRoles = (params: { id: string }) =>
  requestClient.get<BaseDataResp<ListUserSystemRolesResp>>(
    `${BASE}/users/${params.id}/system-roles`,
  );

export const createOrUpdateUserSystemRoles = (
  params: Omit<ListUserSystemRolesResp, 'id'> & { id: string },
) =>
  requestClient.put<BaseDataResp<UpdateUserSystemRoleResp>>(
    `${BASE}/users/${params.id}/system-roles`,
    {
      grants: params.grants,
      version: params.version,
    },
  );
