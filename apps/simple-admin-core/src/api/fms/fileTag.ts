import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type { TagInfo, TagListResp } from './model/fileTagModel';
import type {
  ListFileTagsReqParams,
  UpdateFileTagReq as GenUpdateFileTagReq,
} from '#/api/generated/fileComponents';

import { requestClient } from '#/api/request';

const BASE = '/fms-api/v1/file-tags';

export const getTagList = (params: ListFileTagsReqParams) =>
  requestClient.get<BaseDataResp<TagListResp>>(BASE, { params });

export const createTag = (params: TagInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateTag = (params: GenUpdateFileTagReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteTag = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getTagById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<TagInfo>>(`${BASE}/${params.id}`);
