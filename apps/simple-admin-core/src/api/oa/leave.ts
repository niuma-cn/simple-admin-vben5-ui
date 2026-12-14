import { requestClient } from '#/api/request';

/** OA 请假资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface OaLeave {
  id: string;
  requestNo: string;
  applicantId: number;
  applicantName: string;
  deptName: string;
  jobTitle: string;
  leaveType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  reason: string;
  status: number;
  approverName: string;
  createTime: string;
  updateTime: string;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version: number;
}

/** 请假列表参数（页码 + 扁平筛选）。 */
export interface OaLeaveListReq {
  page?: number;
  pageSize?: number;
  keyword?: string;
  leaveType?: string;
  status?: number;
  startTime?: string;
  endTime?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface OaLeaveListResp {
  data: OaLeave[];
  total: number;
}

/** 新增/编辑表单载荷。 */
export interface OaLeaveSaveReq {
  endTime: string;
  leaveType: string;
  reason: string;
  startTime: string;
}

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
