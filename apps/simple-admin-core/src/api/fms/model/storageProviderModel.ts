import type {
  StorageProviderInfo as GenStorageProviderInfo,
  ListStorageProvidersResp as GenStorageProviderListResp,
} from '#/api/generated/fileComponents';

// 类型真源是 service/file/api/desc/fms/storage_provider.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type StorageProviderInfo = GenStorageProviderInfo;

export type ListStorageProvidersResp = GenStorageProviderListResp;
