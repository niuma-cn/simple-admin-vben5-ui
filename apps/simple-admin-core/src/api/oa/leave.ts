import { requestClient } from '#/api/request';

/** OA 请假资源（AIP-122，资源名形如 leaves/123）。 */
export interface OaLeave {
  name: string;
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
}

/** AIP-158/160/132 列表参数。 */
export interface OaLeaveListReq {
  page_size?: number;
  page_token?: string;
  filter?: string;
  order_by?: string;
}

export interface OaLeaveListResp {
  leaves: OaLeave[];
  nextPageToken: string;
  totalSize: number;
}

/** 新增/编辑表单载荷；id 由资源名定位，不再随表单提交。 */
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

/** 列表（AIP-158/160/132）：游标分页 + filter/order_by。 */
export const getLeaveList = (params: OaLeaveListReq) => {
  return requestClient.get<OaBaseResp<OaLeaveListResp>>(LEAVES_URL, { params });
};

/** 创建（AIP-133）：申请人取当前登录用户，状态由服务端置为审批中。 */
export const createLeave = (data: OaLeaveSaveReq) => {
  return requestClient.post<OaBaseResp<OaLeave>>(LEAVES_URL, data);
};

/** 更新（AIP-134）：默认全量可编辑字段，可传 update_mask 收窄。 */
export const updateLeave = (
  id: string,
  data: OaLeaveSaveReq,
  updateMask?: string,
) => {
  return requestClient.request<OaBaseResp<OaLeave>>(`${LEAVES_URL}/${id}`, {
    data,
    method: 'PATCH',
    params: updateMask ? { update_mask: updateMask } : undefined,
  });
};

/** 删除（AIP-135/164）：服务端软删，撤回后列表不可见。 */
export const deleteLeave = (id: string) => {
  return requestClient.delete<OaBaseResp<OaLeave>>(`${LEAVES_URL}/${id}`);
};

/** 从资源名里取末段 id（leaves/123 → 123）。 */
export const leaveId = (name?: string) => (name ?? '').split('/').pop() ?? '';
