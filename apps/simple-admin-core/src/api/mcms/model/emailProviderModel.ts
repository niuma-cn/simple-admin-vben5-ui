import type {
  EmailProviderInfo as GenEmailProviderInfo,
  ListEmailProvidersResp as GenEmailProviderListResp,
} from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/desc/core/mcms.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** version 必填：更新走乐观锁，需回传列表行里的 version。 */
export type EmailProviderInfo = GenEmailProviderInfo & { version: number };

export type ListEmailProvidersResp = GenEmailProviderListResp;
