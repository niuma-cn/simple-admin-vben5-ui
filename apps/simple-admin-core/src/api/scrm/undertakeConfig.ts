import { requestClient } from '#/api/request';

/** 承接配置下的单个承接商品。 */
export interface UndertakeProduct {
  /** 已承接人数 */
  assigned_count: number;
  /** 承接上限（人数） */
  limit_count: number;
  product_id: number;
  product_name: string;
}

/**
 * 承接配置列表项。
 *
 * 字段与参考页面 https://ia-background-h5.caijisong.com.cn/customer/undertake-config
 * 的列表列一一对应，顺序一致。
 */
export interface UndertakeConfig {
  appid: string;
  department_id: number;
  department_name: string;
  /** 生效时间类型：1 长期有效，2 指定时间 */
  effective_type: number;
  effective_end: string;
  effective_start: string;
  employee_avatar: string;
  employee_name: string;
  id: number;
  products: UndertakeProduct[];
  /** 客户状态：1 承接中，2 不承接 */
  status: number;
  update_time: string;
  version: number;
  wecom_avatar: string;
  wecom_name: string;
  wecom_userid: string;
}

/**
 * 列表查询条件，键名与参考请求 POST /api/v1/undertake/config/list 一致。
 * wecom_userid / department_id / product_ids 均为逗号串（参考页面即如此）。
 */
export interface UndertakeConfigListReq {
  department_id?: string;
  limit?: number;
  page?: number;
  product_ids?: string;
  sort_field?: string;
  sort_order?: string;
  status?: number;
  update_time_end?: string;
  update_time_start?: string;
  wecom_userid?: string;
}

export interface UndertakeConfigListResp {
  items: UndertakeConfig[];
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

/** 承接配置列表：筛选条件与顺序对齐参考页面（企微ID/部门/员工企微/商品/更新时间/状态）。 */
export const getUndertakeConfigList = (params: UndertakeConfigListReq) => {
  return requestClient.post<ScrmBaseResp<UndertakeConfigListResp>>(
    '/scrm-api/undertake/config/list',
    params,
  );
};

/** 商品名称筛选项：取承接配置里已使用的商品（参考系统由商品中心提供）。 */
export const getUndertakeProductOptions = () => {
  return requestClient.post<ScrmBaseResp<{ items: UndertakeProductOption[] }>>(
    '/scrm-api/undertake/config/product_options',
    {},
  );
};
