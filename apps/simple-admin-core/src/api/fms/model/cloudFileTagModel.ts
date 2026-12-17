import type {
  CloudFileTagInfo as GenCloudFileTagInfo,
  ListCloudFileTagsResp as GenCloudFileTagListResp,
} from '#/api/generated/fileComponents';

// 类型真源是 service/file/api/desc/fms/cloud_file_tag.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type CloudFileTagInfo = GenCloudFileTagInfo;

export type ListCloudFileTagsResp = GenCloudFileTagListResp;
