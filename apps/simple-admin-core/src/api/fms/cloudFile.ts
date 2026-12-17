import type { BaseDataResp, BaseResp, BaseUUIDReq, BaseUUIDsReq } from '#/api/model/baseModel';
import type {
  CloudFileDeleteReq,
  CloudFileInfo,
  ListCloudFilesResp,
} from './model/cloudFileModel';
import type {
  ListCloudFilesReqParams,
  UploadCloudFileResp,

  UpdateCloudFileReq as GenUpdateCloudFileReq,
} from '#/api/generated/fileComponents';

import { requestClient } from '#/api/request';

const BASE = '/fms-api/v1/cloud-files';

export const getCloudFileList = (params: ListCloudFilesReqParams) =>
  requestClient.get<BaseDataResp<ListCloudFilesResp>>(BASE, { params });

export const createCloudFile = (params: CloudFileInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateCloudFile = (params: GenUpdateCloudFileReq & { id: string }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteCloudFile = (params: BaseUUIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/batch-deletions`, params);

export const getCloudFileById = (params: BaseUUIDReq) =>
  requestClient.get<BaseDataResp<CloudFileInfo>>(`${BASE}/${params.id}`);

export function uploadCloudFile(file: File, provider = '') {
  return requestClient.upload<BaseDataResp<UploadCloudFileResp>>(
    `${BASE}/contents`,
    { file, provider },
  );
}

export const deleteCloudFileByUrl = (params: CloudFileDeleteReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);
