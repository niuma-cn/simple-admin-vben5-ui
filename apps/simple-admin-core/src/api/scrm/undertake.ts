import { requestClient } from '#/api/request';

/** 客户承接列表项（字段顺序与页面列顺序一致）。 */
export interface UndertakeInfo {
  contact_qr: string;
  customer_account: string;
  customer_name: string;
  customer_nickname: string;
  /** 雪花 ID 字符串（json-bigint 以字符串返回，避免 JS 精度丢失） */
  id?: string;
  order_no: string;
  pay_time: string;
  product_id: number;
  product_name: string;
  remark: string;
  sales: string;
  /** 客户状态：1 待承接，2 已承接，3 已失效 */
  status: number;
  teacher: string;
  undertake_employee: string;
}

/** 列表查询条件，键名与后端 /undertake/list 契约一致。 */
export interface UndertakeListReq {
  customer_account?: string;
  customer_name?: string;
  customer_nickname?: string;
  limit?: number;
  order_no?: string;
  page?: number;
  pay_time_end?: string;
  pay_time_start?: string;
  product_ids?: string;
  sales?: string;
  status?: number;
  undertake_employee?: string;
}

export interface UndertakeListResp {
  items: UndertakeInfo[];
  total: number;
}

/** 商品名称筛选下拉选项。 */
export interface UndertakeProductOption {
  product_id: number;
  product_name: string;
}

interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 客户承接列表（AIP-158 分页 + 页面九项筛选）。 */
export const getUndertakeList = (params: UndertakeListReq) => {
  return requestClient.post<ScrmBaseResp<UndertakeListResp>>(
    '/scrm-api/undertake/list',
    params,
  );
};

/** 商品名称下拉选项（取承接记录里已使用的商品）。 */
export const getUndertakeProducts = () => {
  return requestClient.post<ScrmBaseResp<{ items: UndertakeProductOption[] }>>(
    '/scrm-api/undertake/product_options',
    {},
  );
};

/** AIP-131：按主键读取单条承接记录。 */
export const getUndertake = (id: string) => {
  return requestClient.post<ScrmBaseResp<UndertakeInfo>>(
    '/scrm-api/undertake/get',
    { id },
  );
};

/** AIP-133：新增承接记录（id 由服务端分配）。 */
export const createUndertake = (data: UndertakeInfo) => {
  return requestClient.post<ScrmBaseResp<UndertakeInfo>>(
    '/scrm-api/undertake/create',
    data,
  );
};

/** AIP-134：更新承接记录（表单全量提交）。 */
export const updateUndertake = (data: UndertakeInfo) => {
  return requestClient.post<ScrmBaseResp<UndertakeInfo>>(
    '/scrm-api/undertake/update',
    data,
  );
};

/** AIP-135：软删除单条承接记录。 */
export const deleteUndertake = (id: string) => {
  return requestClient.post<ScrmBaseResp<null>>('/scrm-api/undertake/delete', {
    id,
  });
};
