import type { DepartmentInfo as GenDepartmentInfo } from '#/api/generated/coreComponents';

import type {
  BaseDataResp,
  BaseIDReq,
  BaseIDsReq,
  BaseListReq,
  BaseListResp,
  BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：契约里 version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type DepartmentInfo = GenDepartmentInfo & {
  version: number;
};

export type DepartmentListResp = BaseListResp<DepartmentInfo>;

enum Api {
  CreateDepartment = '/sys-api/department/create',
  DeleteDepartment = '/sys-api/department/delete',
  GetDepartmentById = '/sys-api/department',
  GetDepartmentList = '/sys-api/department/list',
  UpdateDepartment = '/sys-api/department/update',
}

/**
 * @description: Get department list
 */

export const getDepartmentList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<DepartmentListResp>>(
    Api.GetDepartmentList,
    params,
  );
};

/**
 *  @description: Create a new department
 */
export const createDepartment = (params: DepartmentInfo) => {
  return requestClient.post<BaseResp>(Api.CreateDepartment, params);
};

/**
 *  @description: Update the department
 */
export const updateDepartment = (params: DepartmentInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateDepartment, params);
};

/**
 *  @description: Delete departments
 */
export const deleteDepartment = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteDepartment, params);
};

/**
 *  @description: Get department By ID
 */
export const getDepartmentById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<DepartmentInfo>>(
    Api.GetDepartmentById,
    params,
  );
};
