import type { TaskLogInfo as GenTaskLogInfo, ListTaskLogsReqParams, ListTaskLogsResp } from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseListResp, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type TaskLogInfo = GenTaskLogInfo & { version: number };
export type TaskLogListResp = BaseListResp<TaskLogInfo>;

const BASE = '/sys-api/v1/task-logs';

export const getTaskLogList = (params: ListTaskLogsReqParams) =>
  requestClient.get<BaseDataResp<ListTaskLogsResp>>(BASE, { params });

export const deleteTaskLog = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getTaskLogById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<TaskLogInfo>>(`${BASE}/${params.id}`);
