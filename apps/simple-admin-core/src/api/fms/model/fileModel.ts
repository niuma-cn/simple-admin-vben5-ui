import type {
  DeleteFileByUrlReq as GenFileDeleteByUrlReq,
  FileInfo as GenFileInfo,
  UpdateFileStatusReq as GenFileStatusReq,
  UpdateFileReq as GenFileUpdateReq,
} from '#/api/generated/fileComponents';

import type { BaseListResp } from '../../model/baseModel';

// 类型真源是 service/file/api/desc/fms/file.api：改字段只需改契约再 `pnpm run gen:api-ts`。

// 本地：契约 FileInfo 的 fileType 是数字、其余字段可空；视图按 fileType: string 与必填字段消费，故收窄。
/** file info response */
export type fileInfo = Omit<
  GenFileInfo,
  'fileType' | 'name' | 'path' | 'publicPath' | 'size' | 'tagIds'
> & {
  fileType: string;
  name: string;
  path: string;
  publicPath: string;
  size: number;
  tagIds: number[];
};

/** file list response */
export type FileListResp = BaseListResp<fileInfo>;

// 本地：契约 UpdateFileStatusReq.status 是数字（1 公开 / 2 私有），视图用 boolean。
/** change status request */
export type changeStatusReq = Omit<GenFileStatusReq, 'status'> & {
  status: boolean;
};

// 契约 name/tagIds 可空：服务端按字段是否出现决定是否更新，tagIds 空数组表示清空。
/**
 *  author: Ryan Su
 *  @description: update file info request
 */
export type updateFileInfoReq = GenFileUpdateReq;

/**
 *  @description: file deletion request
 */

export type FileDeleteReq = GenFileDeleteByUrlReq;
