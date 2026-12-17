import type {
  ApiAuthorityInfo as GenApiAuthorityInfo,
  GetApiAuthorityResp as GenGetApiAuthorityResp,
  GetMenuAuthorityResp as GenGetMenuAuthorityResp,
  ListApisReqParams,
  ListUserSystemRolesResp as GenListUserSystemRolesResp,
  ListUserSystemsResp as GenListUserSystemsResp,
  UpdateUserSystemRoleResp as GenUpdateUserSystemRoleResp,
  UserSystemRoleInfo as GenUserSystemRoleInfo,
} from '#/api/generated/coreComponents';

export type ListApisReq = ListApisReqParams;
export type ApiAuthorityInfo = GenApiAuthorityInfo;
export type GetApiAuthorityReq = { id: number };
export type GetApiAuthorityResp = GenGetApiAuthorityResp;
export type CreateOrUpdateApiAuthorityReq = {
  roleId: number;
  data: ApiAuthorityInfo[];
  version: number;
};
export type GetMenuAuthorityResp = GenGetMenuAuthorityResp;
export type CreateOrUpdateMenuAuthorityReq = {
  roleId: number;
  menuIds: number[];
  version: number;
};
export type UserSystemRoleInfo = GenUserSystemRoleInfo;
export type ListUserSystemsResp = GenListUserSystemsResp;
export type ListUserSystemRolesResp = GenListUserSystemRolesResp;
export type UpdateUserSystemRoleResp = GenUpdateUserSystemRoleResp;
