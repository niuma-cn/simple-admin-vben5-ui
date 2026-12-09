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
  id: number;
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
