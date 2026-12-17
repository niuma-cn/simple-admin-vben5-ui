import type { BaseDataResp, BaseResp, BaseUUIDReq, BaseUUIDsReq } from '#/api/model/baseModel';
import type {
  ListMembersReqParams,
  ListMembersResp,
  MemberInfo,
  UpdateMemberReq as GenUpdateMemberReq,
} from '#/api/generated/memberComponents';

import { requestClient } from '#/api/request';

const BASE = '/mms-api/v1/members';

export const getMemberList = (params: ListMembersReqParams) =>
  requestClient.get<BaseDataResp<ListMembersResp>>(BASE, { params });

export const createMember = (params: MemberInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateMember = (params: GenUpdateMemberReq & { id: string }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteMember = (params: BaseUUIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getMemberById = (params: BaseUUIDReq) =>
  requestClient.get<BaseDataResp<MemberInfo>>(`${BASE}/${params.id}`);
