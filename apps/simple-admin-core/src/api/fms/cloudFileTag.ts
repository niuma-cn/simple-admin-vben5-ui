import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type { CloudFileTagInfo, ListCloudFileTagsResp } from './model/cloudFileTagModel';
import type {
  ListCloudFileTagsReqParams,
  UpdateCloudFileTagReq as GenUpdateCloudFileTagReq,
} from '#/api/generated/fileComponents';

import { requestClient } from '#/api/request';

const BASE = '/fms-api/v1/cloud-file-tags';

export const getCloudFileTagList = (params: ListCloudFileTagsReqParams) =>
  requestClient.get<BaseDataResp<ListCloudFileTagsResp>>(BASE, { params });

export const createCloudFileTag = (params: CloudFileTagInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateCloudFileTag = (params: GenUpdateCloudFileTagReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteCloudFileTag = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getCloudFileTagById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<CloudFileTagInfo>>(`${BASE}/${params.id}`);
