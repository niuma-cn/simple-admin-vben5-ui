import type {
  CustomerFollowUser as GenCustomerFollowUser,
  CustomerInfo as GenCustomerInfo,
  ListCustomersReqParams as GenCustomerListReqParams,
  ListCustomersResp as GenCustomerListResp,
  CustomerTabs,
} from '#/api/generated/scrmComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/scrm/api/desc/scrm/customer.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。

/** 未标 ",string" 的 int64 运行时可能是 string（雪花 ID 超出 JS 精度）。 */
type IdUnion<T, K extends keyof T> = Omit<T, K> & { [P in K]: number | string };

/** SCRM 客户列表的负责人/协助人。 */
export type ScrmCustomerFollowUser = IdUnion<
  GenCustomerFollowUser,
  'accountId' | 'yhid'
>;

/** SCRM 客户资源。 */
export type ScrmCustomer = Omit<
  GenCustomerInfo,
  'assistant' | 'followUsers' | 'salespersonLeaderYhid' | 'salespersonYhid'
> & {
  assistant: ScrmCustomerFollowUser;
  followUsers: ScrmCustomerFollowUser[];
  salespersonLeaderYhid: number | string;
  salespersonYhid: number | string;
};

/** 客户列表参数（页码 + 扁平筛选）；tab 是分栏（all/mine/assist）。 */
export type ScrmCustomerListReq = Omit<
  GenCustomerListReqParams,
  'assistantUserIds' | 'followUserIds' | 'tab'
> & {
  tab?: 'all' | 'assist' | 'mine';
  followUserIds?: Array<number | string>;
  assistantUserIds?: Array<number | string>;
};

export type ScrmCustomerTabs = CustomerTabs;

export type ScrmCustomerListResp = Omit<GenCustomerListResp, 'data'> & {
  data: ScrmCustomer[];
};

// 本地：泛型响应包装，生成文件无对应类型。
interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 客户列表。 */
export const getCustomerList = (params: ScrmCustomerListReq) => {
  return requestClient.get<ScrmBaseResp<ScrmCustomerListResp>>(
    '/scrm-api/v1/customers',
    { params },
  );
};
