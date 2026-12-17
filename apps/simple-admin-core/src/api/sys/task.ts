import type {
  ListTasksReqParams,
  ListTasksResp,
  TaskInfo as GenTaskInfo,
  UpdateTaskReq as GenUpdateTaskReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseListResp, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type TaskInfo = GenTaskInfo & { version: number };
export type TaskListResp = BaseListResp<TaskInfo>;

const BASE = '/sys-api/v1/tasks';

export const getTaskList = (params: ListTasksReqParams) =>
  requestClient.get<BaseDataResp<ListTasksResp>>(BASE, { params });

export const createTask = (params: TaskInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateTask = (params: GenUpdateTaskReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteTask = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getTaskById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<TaskInfo>>(`${BASE}/${params.id}`);
