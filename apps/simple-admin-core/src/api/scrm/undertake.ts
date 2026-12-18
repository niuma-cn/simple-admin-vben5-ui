import type {
  CreateUndertakeReq,
  UndertakeInfo as GenUndertakeInfo,
  ListUndertakesReqParams,
  ListUndertakesResp as GenUndertakeListResp,
  UndertakeProductOption as GenUndertakeProductOption,
} from '#/api/generated/scrmComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/scrm/api/desc/scrm/undertake.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。

/** 未标 ",string" 的 int64 运行时可能是 string（雪花 ID 超出 JS 精度）。 */
type IdUnion<T, K extends keyof T> = Omit<T, K> & { [P in K]: number | string };

/** 客户承接资源。 */
export type UndertakeInfo = IdUnion<
  GenUndertakeInfo,
  'customerId' | 'productId' | 'undertakeUserId'
>;

/** 承接列表参数（页码 + 扁平筛选）；productIds 是逗号分隔的商品 ID。 */
export type UndertakeListReq = ListUndertakesReqParams;

export type ListUndertakesResp = Omit<GenUndertakeListResp, 'data'> & {
  data: UndertakeInfo[];
};

/** 创建/编辑载荷；productId 用字符串传递，避免雪花 ID 精度丢失。 */
export type UndertakeSaveReq = Pick<
  CreateUndertakeReq,
  | 'contactQr'
  | 'customerAccount'
  | 'customerName'
  | 'customerNickname'
  | 'orderNo'
  | 'payTime'
  | 'productId'
  | 'productName'
  | 'remark'
  | 'sales'
  | 'status'
  | 'teacher'
  | 'undertakeEmployee'
>;

/** 商品下拉选项。 */
export type UndertakeProductOption = GenUndertakeProductOption;

// 本地：泛型响应包装，生成文件无对应类型。
interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const UNDERTAKES_URL = '/scrm-api/v1/undertakes';

/** 承接列表。 */
export const getUndertakeList = (params: UndertakeListReq) => {
  return requestClient.get<ScrmBaseResp<ListUndertakesResp>>(UNDERTAKES_URL, {
    params,
  });
};

/** 读单条。 */
export const getUndertake = (id: string) => {
  return requestClient.get<ScrmBaseResp<UndertakeInfo>>(
    `${UNDERTAKES_URL}/${id}`,
  );
};

/** 创建。 */
export const createUndertake = (data: UndertakeSaveReq) => {
  return requestClient.post<ScrmBaseResp<UndertakeInfo>>(UNDERTAKES_URL, data);
};

/** 整表单更新 + 乐观锁：version 为打开表单时读到的版本号，冲突返回 409。 */
export const updateUndertake = (
  id: string,
  data: UndertakeSaveReq & { version: number },
) => {
  return requestClient.request<ScrmBaseResp<UndertakeInfo>>(
    `${UNDERTAKES_URL}/${id}`,
    { data, method: 'PATCH' },
  );
};

/** 删除（软删）。 */
export const deleteUndertake = (id: string) => {
  return requestClient.delete<ScrmBaseResp<null>>(`${UNDERTAKES_URL}/${id}`);
};

/** 商品名称下拉选项（独立只读集合）。 */
export const getUndertakeProducts = () => {
  return requestClient.get<
    ScrmBaseResp<{ products: UndertakeProductOption[] }>
  >('/scrm-api/v1/undertake-product-options');
};

/** 统一把资源 id 转成字符串。 */
export const undertakeId = (id?: number | string) => String(id ?? '');
