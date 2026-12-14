import type { BaseListResp } from '../../model/baseModel';

import type { TaskLogInfo as GenTaskLogInfo } from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// id 为雪花 ID、契约为 string（见 desc/core/job.api），手写的 number 是过时标注；
// version 生成可选、视图按必填消费，交叉收窄回必填。
export type TaskLogInfo = GenTaskLogInfo & {
  version: number;
};

/**
 *  @description: TaskLog list response
 */

export type TaskLogListResp = BaseListResp<TaskLogInfo>;
