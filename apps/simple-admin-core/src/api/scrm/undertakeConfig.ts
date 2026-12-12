import { requestClient } from '#/api/request';

/** 承接配置下的单个承接商品。 */
export interface UndertakeProduct {
  assignedCount: number;
  limitCount: number;
  productId: number;
  productName: string;
}

/** 承接配置资源（AIP-122，资源名形如 undertakeConfigs/123）。 */
export interface UndertakeConfig {
  appid: string;
  createTime: string;
  departmentId: number;
  departmentName: string;
  effectiveEnd: string;
  effectiveStart: string;
  /** 生效时间类型：1 长期有效，2 指定时间 */
  effectiveType: number;
  employeeAvatar: string;
  employeeName: string;
  id: number;
  name: string;
  products: UndertakeProduct[];
  /** 客户状态：1 承接中，2 不承接 */
  status: number;
  updateTime: string;
  version: number;
  wecomAvatar: string;
  wecomName: string;
  wecomUserid: string;
}

/** AIP-158/160/132 列表参数；product_ids 是关系过滤，单独保留。 */
export interface UndertakeConfigListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
  product_ids?: string;
}

export interface UndertakeConfigListResp {
  nextPageToken: string;
  totalSize: number;
  undertakeConfigs: UndertakeConfig[];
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

/** 承接配置列表（AIP-158/160/132）。 */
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
