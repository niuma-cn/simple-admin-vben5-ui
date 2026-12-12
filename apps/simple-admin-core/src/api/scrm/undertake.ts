import { requestClient } from '#/api/request';

/** 客户承接资源（AIP-122，资源名形如 undertakes/123）。 */
export interface UndertakeInfo {
  contactQr: string;
  createTime: string;
  customerAccount: string;
  customerId: number;
  customerName: string;
  customerNickname: string;
  id: number;
  name: string;
  orderNo: string;
  payTime: string;
  productId: number;
  productName: string;
  remark: string;
  sales: string;
  /** 客户状态：1 待承接，2 已承接，3 已失效 */
  status: number;
  teacher: string;
  undertakeEmployee: string;
  undertakeUserId: number;
  updateTime: string;
}

/** AIP-158/160/132 列表参数。 */
export interface UndertakeListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
}

export interface UndertakeListResp {
  nextPageToken: string;
  totalSize: number;
  undertakes: UndertakeInfo[];
}

/** 创建/编辑载荷（AIP-133/134）。 */
export interface UndertakeSaveReq {
  contactQr?: string;
  customerAccount: string;
  customerId?: number;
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
  undertakeUserId?: number;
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

/** 承接列表（AIP-158/160/132）。 */
export const getUndertakeList = (params: UndertakeListReq) => {
  return requestClient.get<ScrmBaseResp<UndertakeListResp>>(UNDERTAKES_URL, {
    params,
  });
};

/** 读单条（AIP-131）。 */
export const getUndertake = (id: string) => {
  return requestClient.get<ScrmBaseResp<UndertakeInfo>>(
    `${UNDERTAKES_URL}/${id}`,
  );
};

/** 创建（AIP-133）。 */
export const createUndertake = (data: UndertakeSaveReq) => {
  return requestClient.post<ScrmBaseResp<UndertakeInfo>>(UNDERTAKES_URL, data);
};

/** 局部更新（AIP-134）。 */
export const updateUndertake = (
  id: string,
  data: UndertakeSaveReq,
  updateMask?: string,
) => {
  return requestClient.request<ScrmBaseResp<UndertakeInfo>>(
    `${UNDERTAKES_URL}/${id}`,
    {
      data,
      method: 'PATCH',
      params: updateMask ? { update_mask: updateMask } : undefined,
    },
  );
};

/** 删除（AIP-135，软删）。 */
export const deleteUndertake = (id: string) => {
  return requestClient.delete<ScrmBaseResp<null>>(`${UNDERTAKES_URL}/${id}`);
};

/** 商品名称下拉选项（独立只读集合）。 */
export const getUndertakeProducts = () => {
  return requestClient.get<
    ScrmBaseResp<{ products: UndertakeProductOption[] }>
  >('/scrm-api/v1/undertakeProductOptions');
};

/** 从资源名里取末段 id（undertakes/123 → 123）。 */
export const undertakeId = (name?: string) =>
  (name ?? '').split('/').pop() ?? '';
