import { requestClient } from '#/api/request';

/** 客户承接资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface UndertakeInfo {
  contactQr: string;
  createTime: string;
  customerAccount: string;
  customerId: number | string;
  customerName: string;
  customerNickname: string;
  id: string;
  orderNo: string;
  payTime: string;
  productId: number | string;
  productName: string;
  remark: string;
  sales: string;
  /** 客户状态：1 待承接，2 已承接，3 已失效 */
  status: number;
  teacher: string;
  undertakeEmployee: string;
  undertakeUserId: number | string;
  updateTime: string;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version: number;
}

/** 承接列表参数（页码 + 扁平筛选）；productIds 是逗号分隔的商品 ID。 */
export interface UndertakeListReq {
  page?: number;
  pageSize?: number;
  customerAccount?: string;
  customerName?: string;
  customerNickname?: string;
  productIds?: string;
  status?: number;
  orderNo?: string;
  sales?: string;
  undertakeEmployee?: string;
  payTimeStart?: string;
  payTimeEnd?: string;
}

export interface UndertakeListResp {
  data: UndertakeInfo[];
  total: number;
}

/** 创建/编辑载荷；productId 用字符串传递，避免雪花 ID 精度丢失。 */
export interface UndertakeSaveReq {
  contactQr?: string;
  customerAccount: string;
  customerName?: string;
  customerNickname?: string;
  orderNo?: string;
  payTime: string;
  productId?: number;
  productName: string;
  remark?: string;
  sales?: string;
  status: number;
  teacher?: string;
  undertakeEmployee?: string;
}

/** 商品下拉选项。 */
export interface UndertakeProductOption {
  productId: number;
  productName: string;
}

interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const UNDERTAKES_URL = '/scrm-api/v1/undertakes';

/** 承接列表。 */
export const getUndertakeList = (params: UndertakeListReq) => {
  return requestClient.get<ScrmBaseResp<UndertakeListResp>>(UNDERTAKES_URL, {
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
  >('/scrm-api/v1/undertakeProductOptions');
};

/** 统一把资源 id 转成字符串。 */
export const undertakeId = (id?: number | string) => String(id ?? '');
