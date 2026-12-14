import type { UndertakeConfigListReqParams } from '#/api/generated/scrmComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/scrm/api/desc/scrm/undertake_config.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。

/** 承接配置下的单个承接商品。 */
// 手写：productId 是未标 ",string" 的 int64，雪花 ID 运行时可能为 string。
export interface UndertakeProduct {
  assignedCount: number;
  limitCount: number;
  productId: number | string;
  productName: string;
}

/** 承接配置资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
// 手写：departmentId 是未标 ",string" 的 int64，雪花 ID 运行时可能为 string。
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
export type UndertakeConfigListReq = UndertakeConfigListReqParams & {
  sortOrder?: 'asc' | 'desc';
};

// 手写：data 的元素是手写的 UndertakeConfig（departmentId 为 string）。
export interface UndertakeConfigListResp {
  data: UndertakeConfig[];
  total: number;
}

/** 商品下拉选项。 */
// 手写：productId 是未标 ",string" 的 int64，雪花 ID 运行时可能为 string。
export interface UndertakeProductOption {
  productId: number | string;
  productName: string;
}

// 手写：泛型响应包装，生成文件无对应类型。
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
