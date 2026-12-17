import type {
  DepartmentInfo as GenDepartmentInfo,
  ListDepartmentsReqParams,
  ListDepartmentsResp,
  UpdateDepartmentReq as GenUpdateDepartmentReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type { BaseListResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type DepartmentInfo = GenDepartmentInfo & { version: number };
export type DepartmentListResp = BaseListResp<DepartmentInfo>;

const BASE = '/sys-api/v1/departments';

export const getDepartmentList = (params: ListDepartmentsReqParams) =>
  requestClient.get<BaseDataResp<ListDepartmentsResp>>(BASE, { params });

export const createDepartment = (params: DepartmentInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateDepartment = (params: GenUpdateDepartmentReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteDepartment = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getDepartmentById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<DepartmentInfo>>(`${BASE}/${params.id}`);
