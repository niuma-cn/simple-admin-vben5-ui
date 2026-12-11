import { requestClient } from '#/api/request';

/** OA 请假申请列表项（与 service/oa/api 契约一致）。 */
export interface OaLeave {
  applicantId: number;
  applicantName: string;
  approverName: string;
  createdAt: string;
  deptName: string;
  durationMinutes: number;
  endTime: string;
  /** 雪花 ID：大数由 json-bigint 以字符串返回，种子数据为 number。 */
  id: number | string;
  jobTitle: string;
  leaveType: string;
  reason: string;
  requestNo: string;
  startTime: string;
  status: number;
}

export interface OaLeaveListReq {
  endTime?: string;
  keyword?: string;
  leaveType?: string;
  page?: number;
  pageSize?: number;
  startTime?: string;
  status?: number;
}

export interface OaLeaveListResp {
  data: OaLeave[];
  total: number;
}

/** 新增/编辑请假申请的表单载荷；id 仅编辑时提交。 */
export interface OaLeaveSaveReq {
  endTime: string;
  id?: string;
  leaveType: string;
  reason: string;
  startTime: string;
}

interface OaBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 请假申请：分页 + 关键词/类型/状态/开始时间区间筛选。 */
export const getLeaveList = (params: OaLeaveListReq) => {
  return requestClient.post<OaBaseResp<OaLeaveListResp>>(
    '/oa-api/leave/list',
    params,
  );
};

/** 新增请假申请（AIP-133）：申请人取当前登录用户，状态由服务端置为审批中。 */
export const createLeave = (data: Omit<OaLeaveSaveReq, 'id'>) => {
  return requestClient.post<OaBaseResp<OaLeave>>('/oa-api/leave/create', data);
};

/** 编辑请假申请（AIP-134）：表单全量提交。 */
export const updateLeave = (data: OaLeaveSaveReq & { id: string }) => {
  return requestClient.post<OaBaseResp<OaLeave>>('/oa-api/leave/update', data);
};

/** 撤回请假申请（AIP-136）：服务端软删，撤回后列表不可见。 */
export const revokeLeave = (id: string) => {
  return requestClient.post<OaBaseResp<OaLeave>>('/oa-api/leave/revoke', {
    id,
  });
};
