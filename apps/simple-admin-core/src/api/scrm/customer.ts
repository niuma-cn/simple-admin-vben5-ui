import type { CustomerTabs } from '#/api/generated/scrmComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/scrm/api/desc/scrm/customer.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。

/** SCRM 客户列表的负责人/协助人；雪花 ID 由 json-bigint 以字符串返回。 */
// 手写：yhid/accountId 是未标 ",string" 的 int64，雪花 ID 运行时为 string，生成类型是 number。
export interface ScrmCustomerFollowUser {
  accountId: number | string;
  avatar: string;
  name: string;
  wxworkUserid: string;
  yhid: number | string;
}

/** SCRM 客户资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
// 手写：销售/上级/跟进人 ID 是未标 ",string" 的 int64，雪花 ID 运行时为 string，生成类型是 number。
export interface ScrmCustomer {
  age: number;
  allocateTime: string;
  assistant: ScrmCustomerFollowUser;
  avatar: string;
  birthday: string;
  channel: string;
  createTime: string;
  customerName: string;
  customerType: string;
  externalUserid: string;
  followCount: number;
  followUsers: ScrmCustomerFollowUser[];
  gender: number;
  grade: string;
  id: string;
  idCard: string;
  isBlacklist: number;
  isPublic: number;
  lastFollowContent: string;
  lastFollowTime: string;
  location: string;
  nextFollowTime: string;
  nickname: string;
  phone: string;
  profession: string;
  qq: string;
  realname: string;
  remark: string;
  salespersonLeaderName: string;
  salespersonLeaderYhid: number | string;
  salespersonName: string;
  salespersonYhid: number | string;
  school: string;
  stageId: number;
  stageName: string;
  tags: string[];
  unionid: string;
  username: string;
  wechatRemark: string;
}

/** 客户列表参数（页码 + 扁平筛选）；tab 是分栏（all/mine/assist）。 */
// 手写：tab 契约是 string 收窄为字面量，followUserIds/assistantUserIds 的雪花 ID 运行时可能为 string。
export interface ScrmCustomerListReq {
  page?: number;
  pageSize?: number;
  tab?: 'all' | 'assist' | 'mine';
  keyword?: string;
  stageId?: number;
  followUserId?: number;
  nickname?: string;
  remark?: string;
  phone?: string;
  createTimeStart?: string;
  createTimeEnd?: string;
  followUserIds?: Array<number | string>;
  wxworkAddUser?: string;
  assistantUserIds?: Array<number | string>;
  nextFollowStart?: string;
  nextFollowEnd?: string;
}

export type ScrmCustomerTabs = CustomerTabs;

// 手写：data 的元素是手写的 ScrmCustomer（雪花 ID 为 string）。
export interface ScrmCustomerListResp {
  data: ScrmCustomer[];
  tabs: ScrmCustomerTabs;
  total: number;
}

// 手写：泛型响应包装，生成文件无对应类型。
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
