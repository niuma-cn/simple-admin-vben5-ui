import type {
  DeleteCloudFileByUrlReq as GenCloudFileDeleteByUrlReq,
  CloudFileInfo as GenCloudFileInfo,
  ListCloudFilesResp as GenCloudFileListResp,
} from '#/api/generated/fileComponents';

// 类型真源是 service/file/api/desc/fms/cloud_file.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type CloudFileInfo = GenCloudFileInfo;

export type ListCloudFilesResp = GenCloudFileListResp;

/** CloudFile deletion request */
export type CloudFileDeleteReq = GenCloudFileDeleteByUrlReq;
