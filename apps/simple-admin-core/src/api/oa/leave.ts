import type {
  CreateLeaveReq,
  LeaveInfo,
  ListLeavesReqParams,
  ListLeavesResp,
} from '#/api/generated/oaComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/oa/api/oa.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type OaLeave = LeaveInfo;
export type OaLeaveListReq = ListLeavesReqParams;
export type OaLeaveListResp = ListLeavesResp;
/** 新增/编辑表单载荷；更新时额外带 version（乐观锁）。 */
export type OaLeaveSaveReq = CreateLeaveReq;

interface OaBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const LEAVES_URL = '/oa-api/v1/leaves';

/** 列表：页码分页 + 扁平筛选。 */
export const getLeaveList = (params: OaLeaveListReq) => {
  return requestClient.get<OaBaseResp<OaLeaveListResp>>(LEAVES_URL, { params });
};

/** 创建：申请人取当前登录用户，状态由服务端置为审批中。 */
export const createLeave = (data: OaLeaveSaveReq) => {
  return requestClient.post<OaBaseResp<OaLeave>>(LEAVES_URL, data);
};

/** 整表单更新 + 乐观锁：version 为打开表单时读到的版本号，冲突返回 409。 */
export const updateLeave = (
  id: string,
  data: OaLeaveSaveReq & { version: number },
) => {
  return requestClient.request<OaBaseResp<OaLeave>>(`${LEAVES_URL}/${id}`, {
    data,
    method: 'PATCH',
  });
};

/** 删除：服务端软删，撤回后列表不可见。 */
export const deleteLeave = (id: string) => {
  return requestClient.delete<OaBaseResp<OaLeave>>(`${LEAVES_URL}/${id}`);
};

/** 统一把资源 id 转成字符串。 */
export const leaveId = (id?: number | string) => String(id ?? '');
