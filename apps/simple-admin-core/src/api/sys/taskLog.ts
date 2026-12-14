import type { TaskLogInfo as GenTaskLogInfo } from '#/api/generated/coreComponents';

import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseListResp,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：契约里 id 是雪花 ID 字符串、version 可选；视图按 version 必填消费，交叉收窄回必填。
export type TaskLogInfo = GenTaskLogInfo & {
  version: number;
};

export type TaskLogListResp = BaseListResp<TaskLogInfo>;

enum Api {
  CreateTaskLog = '/sys-api/task_log/create',
  DeleteTaskLog = '/sys-api/task_log/delete',
  GetTaskLogById = '/sys-api/task_log',
  GetTaskLogList = '/sys-api/task_log/list',
  UpdateTaskLog = '/sys-api/task_log/update',
}

/**
 * @description: Get task log list
 */

export const getTaskLogList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<TaskLogListResp>>(
    Api.GetTaskLogList,
    params,
  );
};

/**
 *  @description: Create a new task log
 */
export const createTaskLog = (params: TaskLogInfo) => {
  return requestClient.post<BaseResp>(Api.CreateTaskLog, params);
};

/**
 *  @description: Update the task log
 */
export const updateTaskLog = (params: TaskLogInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateTaskLog, params);
};

/**
 *  @description: Delete task logs
 */
export const deleteTaskLog = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteTaskLog, params);
};

/**
 *  @description: Get task log By ID
 */
export const getTaskLogById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<TaskLogInfo>>(
    Api.GetTaskLogById,
    params,
  );
};
