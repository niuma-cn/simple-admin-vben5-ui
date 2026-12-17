import type {
  DeletePlatformRoleReq as GenPlatformRoleDeleteReq,
  ListPlatformRolesReqParams,
  ListPlatformRolesResp,
  ListRolesReqParams,
  ListRolesResp as GenRoleListResp,
  RoleInfo as GenRoleInfo,
  UpdateRoleReq as GenUpdateRoleReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseListResp, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type RoleInfo = GenRoleInfo & { version: number };
export type RoleListResp = BaseListResp<RoleInfo>;
export type ListPlatformRolesReq = ListPlatformRolesReqParams;
export type DeletePlatformRoleReq = GenPlatformRoleDeleteReq;

const BASE = '/sys-api/v1/roles';
const PLATFORM_BASE = '/sys-api/v1/platform/roles';

export const getRoleList = (params: ListRolesReqParams) =>
  requestClient.get<BaseDataResp<GenRoleListResp>>(BASE, { params });

export const createRole = (params: RoleInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateRole = (params: GenUpdateRoleReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteRole = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getRoleById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<RoleInfo>>(`${BASE}/${params.id}`);

export const getPlatformRoleList = (params: ListPlatformRolesReq) =>
  requestClient.get<BaseDataResp<ListPlatformRolesResp>>(PLATFORM_BASE, { params });

export const createPlatformRole = (params: RoleInfo) =>
  requestClient.post<BaseResp>(PLATFORM_BASE, params);

export const updatePlatformRole = (params: GenUpdateRoleReq & { id: number }) =>
  requestClient.put<BaseResp>(`${PLATFORM_BASE}/${params.id}`, params);

export const deletePlatformRole = (params: DeletePlatformRoleReq) =>
  requestClient.post<BaseResp>(`${PLATFORM_BASE}/deletions`, params);
