import { requestClient } from '#/api/request';

/** 承接配置下的单个承接商品。 */
export interface UndertakeProduct {
  assignedCount: number;
  limitCount: number;
  productId: number | string;
  productName: string;
}

/** 承接配置资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface UndertakeConfig {
  appid: string;
  createTime: string;
  departmentId: number | string;
  departmentName: string;
  effectiveEnd: string;
  effectiveStart: string;
  /** 生效时间类型：1 长期有效，2 指定时间 */
  effectiveType: number;
  employeeAvatar: string;
  employeeName: string;
  id: string;
  products: UndertakeProduct[];
  /** 客户状态：1 承接中，2 不承接 */
  status: number;
  updateTime: string;
  version: number;
  wecomAvatar: string;
  wecomName: string;
  wecomUserid: string;
}

/** 承接配置列表参数（页码 + 扁平筛选）；多选 ID 用逗号分隔。 */
export interface UndertakeConfigListReq {
  page?: number;
  pageSize?: number;
  wecomUserid?: string;
  departmentId?: string;
  employeeWecomUserids?: string;
  productIds?: string;
  updateTimeStart?: string;
  updateTimeEnd?: string;
  status?: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface UndertakeConfigListResp {
  data: UndertakeConfig[];
  total: number;
}

/** 商品下拉选项。 */
export interface UndertakeProductOption {
  productId: number | string;
  productName: string;
}

interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 承接配置列表。 */
export const getUndertakeConfigList = (params: UndertakeConfigListReq) => {
  return requestClient.get<ScrmBaseResp<UndertakeConfigListResp>>(
    '/scrm-api/v1/undertakeConfigs',
    { params },
  );
};

/** 商品名称筛选项：取承接配置里已使用的商品。 */
export const getUndertakeProductOptions = () => {
  return requestClient.get<
    ScrmBaseResp<{ products: UndertakeProductOption[] }>
  >('/scrm-api/v1/undertakeConfigProductOptions');
};
