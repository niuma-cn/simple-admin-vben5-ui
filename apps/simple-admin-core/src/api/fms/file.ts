import type { BaseDataResp, BaseResp, BaseUUIDsReq } from '#/api/model/baseModel';
import type {
  FileDeleteReq,
  FileListResp,
} from './model/fileModel';
import type {
  ListFilesReqParams,
  UpdateFileStatusReq as GenFileStatusReq,
  UploadFileResp,
  UpdateFileReq as GenUpdateFileReq,
} from '#/api/generated/fileComponents';

import { requestClient } from '#/api/request';

const BASE = '/fms-api/v1/files';

export function uploadFile(
  file: File,
  params?: { fileType?: number; md5?: string; tagIds?: number[] },
) {
  return requestClient.upload<BaseDataResp<UploadFileResp>>(BASE, {
    file,
    ...params,
  });
}

export const getFileList = (params: ListFilesReqParams) =>
  requestClient.get<BaseDataResp<FileListResp>>(BASE, { params });

export const updateFileInfo = (params: GenUpdateFileReq & { id: string }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteFile = (params: BaseUUIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/batch-deletions`, params);

export const setFileStatus = (
  id: string,
  status: GenFileStatusReq['status'],
) =>
  requestClient.request<BaseResp>(`${BASE}/${id}/status`, {
    method: 'PATCH',
    data: { status },
  });

export const downloadFile = (id: number | string) =>
  requestClient.download(`${BASE}/${id}/content`);

export const deleteFileByUrl = (params: FileDeleteReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);
