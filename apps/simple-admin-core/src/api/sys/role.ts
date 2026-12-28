import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

import { fromCoreList, fromCoreTime, toCorePage } from './core';
import { type RoleInfo, type RoleListResp } from './model/roleModel';

/** Core 角色管理接口 */
enum CoreApi {
  CreateRole = '/system/role/info/create',
  DeleteRole = '/system/role/info/delete',
  GetRoleList = '/system/role/info/index',
  UpdateRole = '/system/role/info/update',
}

/** Core 角色信息 */
interface CoreRoleInfo {
  id?: number | string;
  name?: string;
  code?: string;
  desc?: string;
  status?: number;
  createdTime?: number | string;
}

/** Core 角色列表响应 */
interface CoreRoleListResp {
  list?: CoreRoleInfo[];
  total?: number | string;
}

/** 把 Core 角色信息转换为页面模型 */
function mapCoreRole(role: CoreRoleInfo): RoleInfo {
  return {
    id: Number(role.id),
    createdAt: fromCoreTime(role.createdTime),
    status: role.status,
    name: role.name,
    trans: role.name,
    code: role.code,
    remark: role.desc,
  };
}

/**
 * @description: Get role list
 */
export async function getRoleList(
  params: BaseListReq & { name?: string; status?: number },
): Promise<BaseDataResp<RoleListResp>> {
  const req: Record<string, any> = {
    page: toCorePage(params.page, params.pageSize),
  };
  if (params.name) {
    req.name = params.name;
  }
  if (params.status !== undefined) {
    req.status = params.status;
  }

  const resp = await requestClient.post<BaseDataResp<CoreRoleListResp>>(
    CoreApi.GetRoleList,
    req,
  );
  const data = resp.data ?? {};
  return {
    code: resp.code,
    msg: resp.msg,
    data: fromCoreList(data.list, data.total, mapCoreRole),
  };
}

/**
 *  @description: Create a new role
 */
export async function createRole(params: RoleInfo): Promise<BaseResp> {
  if (!params.code) {
    return { code: -1, msg: '角色编码不能为空' };
  }
  const resp = await requestClient.post<BaseDataResp<{ id?: number | string }>>(
    CoreApi.CreateRole,
    {
      name: params.name,
      code: params.code,
      desc: params.remark,
      status: params.status ?? 1,
    },
  );
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Update the role
 */
export async function updateRole(params: RoleInfo): Promise<BaseResp> {
  const id = Number(params.id);
  if (!id) {
    return { code: -1, msg: '角色 ID 不能为空' };
  }
  const resp = await requestClient.post<BaseResp>(CoreApi.UpdateRole, {
    id,
    name: params.name,
    desc: params.remark,
    status: params.status,
  });
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Delete roles
 */
export async function deleteRole(params: BaseIDsReq): Promise<BaseResp> {
  for (const id of params.ids) {
    const resp = await requestClient.post<BaseResp>(CoreApi.DeleteRole, {
      id: Number(id),
    });
    if (resp.code !== 0) {
      return resp;
    }
  }
  return { code: 0, msg: 'success' };
}

/**
 *  @description: Get role By ID
 */
export async function getRoleById(
  params: BaseIDReq,
): Promise<BaseDataResp<RoleInfo>> {
  const id = Number(params.id);
  if (!id) {
    return { code: -1, msg: '角色 ID 不能为空', data: {} as RoleInfo };
  }
  const resp = await requestClient.post<BaseDataResp<CoreRoleListResp>>(
    CoreApi.GetRoleList,
    {
      page: toCorePage(1, 1),
      ids: [id],
    },
  );
  const role = resp.data?.list?.[0];
  return {
    code: resp.code,
    msg: resp.msg,
    data: role ? mapCoreRole(role) : ({} as RoleInfo),
  };
}
