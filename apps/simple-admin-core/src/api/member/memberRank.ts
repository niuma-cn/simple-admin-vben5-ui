import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type { MemberRankInfo, ListMemberRanksResp } from '#/api/generated/memberComponents';
import type { ListMemberRanksReqParams, UpdateMemberRankReq } from '#/api/generated/memberComponents';

import { requestClient } from '#/api/request';

const BASE = '/mms-api/v1/member-ranks';

export const getMemberRankList = (params: ListMemberRanksReqParams) =>
  requestClient.get<BaseDataResp<ListMemberRanksResp>>(BASE, { params });

export const createMemberRank = (params: MemberRankInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateMemberRank = (params: UpdateMemberRankReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteMemberRank = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getMemberRankById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<MemberRankInfo>>(`${BASE}/${params.id}`);
