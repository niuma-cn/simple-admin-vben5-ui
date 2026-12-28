import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

import { fromCoreId, fromCoreList, toCoreId, toCorePage } from './core';
import {
  type DepartmentInfo,
  type DepartmentListResp,
} from './model/departmentModel';

/** Core 部门管理接口 */
enum CoreApi {
  CreateDepartment = '/system/dept/info/create',
  DeleteDepartment = '/system/dept/info/delete',
  GetDepartmentById = '/system/dept/info/read',
  GetDepartmentList = '/system/dept/info/index',
  UpdateDepartment = '/system/dept/info/update',
}

/** 页面中的顶级部门占位 ID，对应 Core 的根节点 1 */
const PAGE_ROOT_PARENT_ID = 1_000_000;

/** Core 部门信息 */
interface CoreDeptInfo {
  id?: number | string;
  parentID?: number | string;
  name?: string;
  sort?: number;
  desc?: string;
  status?: number;
}

/** Core 部门列表响应 */
interface CoreDeptListResp {
  list?: CoreDeptInfo[];
  total?: number | string;
}

/** 把页面父级 ID 转为 Core 父级 ID */
function toCoreParentId(parentId: number | undefined): string | undefined {
  if (parentId === undefined) {
    return undefined;
  }
  if (parentId === PAGE_ROOT_PARENT_ID || parentId <= 0) {
    return '1';
  }
  return toCoreId(parentId);
}

/** 把 Core 父级 ID 转为页面父级 ID */
function fromCoreParentId(parentId: number | string | undefined): number {
  const id = fromCoreId(parentId);
  if (!id || id <= 1) {
    return PAGE_ROOT_PARENT_ID;
  }
  return id;
}

/** 把 Core 部门信息转换为页面模型 */
function mapCoreDepartment(dept: CoreDeptInfo): DepartmentInfo {
  return {
    id: fromCoreId(dept.id),
    parentId: fromCoreParentId(dept.parentID),
    name: dept.name,
    trans: dept.name,
    sort: dept.sort,
    remark: dept.desc,
    status: dept.status,
  };
}

/**
 * @description: Get department list
 */
export async function getDepartmentList(
  params: BaseListReq & {
    name?: string;
    parentId?: number;
    status?: number;
  },
): Promise<BaseDataResp<DepartmentListResp>> {
  const req: Record<string, any> = {
    page: toCorePage(params.page, params.pageSize),
  };
  if (params.name) {
    req.name = params.name;
  }
  if (params.status !== undefined) {
    req.status = params.status;
  }
  const parentID = toCoreParentId(params.parentId);
  if (parentID) {
    req.parentID = parentID;
  }

  const resp = await requestClient.post<BaseDataResp<CoreDeptListResp>>(
    CoreApi.GetDepartmentList,
    req,
  );
  const data = resp.data ?? {};
  return {
    code: resp.code,
    msg: resp.msg,
    data: fromCoreList(data.list, data.total, mapCoreDepartment),
  };
}

/**
 *  @description: Create a new department
 */
export async function createDepartment(
  params: DepartmentInfo,
): Promise<BaseResp> {
  const resp = await requestClient.post<BaseDataResp<{ id?: string }>>(
    CoreApi.CreateDepartment,
    {
      parentID: toCoreParentId(params.parentId ?? PAGE_ROOT_PARENT_ID),
      name: params.name,
      sort: params.sort ?? 0,
      desc: params.remark,
      status: params.status ?? 1,
    },
  );
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Update the department
 */
export async function updateDepartment(
  params: DepartmentInfo,
): Promise<BaseResp> {
  const id = toCoreId(params.id);
  if (!id) {
    return { code: -1, msg: '部门 ID 不能为空' };
  }
  const currentResp = await requestClient.post<BaseDataResp<CoreDeptInfo>>(
    CoreApi.GetDepartmentById,
    { id },
  );
  if (currentResp.code !== 0) {
    return { code: currentResp.code, msg: currentResp.msg };
  }
  const current = currentResp.data ?? {};
  const resp = await requestClient.post<BaseResp>(CoreApi.UpdateDepartment, {
    id,
    parentID: current.parentID,
    name: params.name ?? current.name,
    status: params.status ?? current.status,
    sort: params.sort ?? current.sort,
    desc: params.remark !== undefined ? params.remark : current.desc,
  });
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Delete departments
 */
export async function deleteDepartment(
  params: BaseIDsReq,
): Promise<BaseResp> {
  for (const id of params.ids) {
    const resp = await requestClient.post<BaseResp>(
      CoreApi.DeleteDepartment,
      { id: toCoreId(id) },
    );
    if (resp.code !== 0) {
      return resp;
    }
  }
  return { code: 0, msg: 'success' };
}

/**
 *  @description: Get department By ID
 */
export async function getDepartmentById(
  params: BaseIDReq,
): Promise<BaseDataResp<DepartmentInfo>> {
  const id = toCoreId(params.id);
  if (!id) {
    return {
      code: -1,
      msg: '部门 ID 不能为空',
      data: {} as DepartmentInfo,
    };
  }
  const resp = await requestClient.post<BaseDataResp<CoreDeptInfo>>(
    CoreApi.GetDepartmentById,
    { id, withFather: true, withChildren: true },
  );
  return {
    code: resp.code,
    msg: resp.msg,
    data: resp.data
      ? mapCoreDepartment(resp.data)
      : ({} as DepartmentInfo),
  };
}
