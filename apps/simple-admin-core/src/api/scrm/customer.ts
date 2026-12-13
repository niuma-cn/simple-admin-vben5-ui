import { requestClient } from '#/api/request';

/** SCRM 客户列表的负责人/协助人；雪花 ID 由 json-bigint 以字符串返回。 */
export interface ScrmCustomerFollowUser {
  accountId: number | string;
  avatar: string;
  name: string;
  wxworkUserid: string;
  yhid: number | string;
}

/** SCRM 客户资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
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

export interface ScrmCustomerTabs {
  all: number;
  assist: number;
  mine: number;
}

export interface ScrmCustomerListResp {
  data: ScrmCustomer[];
  tabs: ScrmCustomerTabs;
  total: number;
}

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
