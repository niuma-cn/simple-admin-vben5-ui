import type {
  UndertakeConfigInfo as GenUndertakeConfigInfo,
  ListUndertakeConfigsReqParams,
  ListUndertakeConfigsResp as GenUndertakeConfigListResp,
  UndertakeProduct as GenUndertakeProduct,
  UndertakeProductOption as GenUndertakeProductOption,
} from '#/api/generated/scrmComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/scrm/api/desc/scrm/undertake_config.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。

/** 未标 ",string" 的 int64 运行时可能是 string（雪花 ID 超出 JS 精度）。 */
type IdUnion<T, K extends keyof T> = Omit<T, K> & { [P in K]: number | string };

/** 承接配置下的单个承接商品。 */
export type UndertakeProduct = IdUnion<GenUndertakeProduct, 'productId'>;

/** 承接配置资源。 */
export type UndertakeConfig = Omit<
  GenUndertakeConfigInfo,
  'departmentId' | 'products'
> & {
  departmentId: number | string;
  products: UndertakeProduct[];
};

/** 承接配置列表参数（页码 + 扁平筛选）；多选 ID 用逗号分隔。 */
export type UndertakeConfigListReq = ListUndertakeConfigsReqParams & {
  sortOrder?: 'asc' | 'desc';
};

export type ListUndertakeConfigsResp = Omit<
  GenUndertakeConfigListResp,
  'data'
> & { data: UndertakeConfig[] };

/** 商品下拉选项。 */
export type UndertakeProductOption = IdUnion<
  GenUndertakeProductOption,
  'productId'
>;

// 本地：泛型响应包装，生成文件无对应类型。
interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 承接配置列表。 */
export const getUndertakeConfigList = (params: UndertakeConfigListReq) => {
  return requestClient.get<ScrmBaseResp<ListUndertakeConfigsResp>>(
    '/scrm-api/v1/undertake-configs',
    { params },
  );
};

/** 商品名称筛选项：取承接配置里已使用的商品。 */
export const getUndertakeProductOptions = () => {
  return requestClient.get<
    ScrmBaseResp<{ products: UndertakeProductOption[] }>
  >('/scrm-api/v1/undertake-config-product-options');
};
