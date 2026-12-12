import { requestClient } from '#/api/request';

/** SCRM 客户列表的负责人/协助人。 */
export interface ScrmCustomerFollowUser {
  accountId: number;
  avatar: string;
  name: string;
  wxworkUserid: string;
  yhid: number;
}

/** SCRM 客户资源（AIP-122，资源名形如 customers/123）。 */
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
  id: number;
  idCard: string;
  isBlacklist: number;
  isPublic: number;
  lastFollowContent: string;
  lastFollowTime: string;
  location: string;
  name: string;
  nextFollowTime: string;
  nickname: string;
  phone: string;
  profession: string;
  qq: string;
  realname: string;
  remark: string;
  salespersonLeaderName: string;
  salespersonLeaderYhid: number;
  salespersonName: string;
  salespersonYhid: number;
  school: string;
  stageId: number;
  stageName: string;
  tags: string[];
  unionid: string;
  username: string;
  wechatRemark: string;
}

/** AIP-158/160/132 列表参数；tab 是分栏（all/mine/assist），不是过滤条件。 */
export interface ScrmCustomerListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
  tab?: 'all' | 'assist' | 'mine';
}

export interface ScrmCustomerTabs {
  all: number;
  assist: number;
  mine: number;
}

export interface ScrmCustomerListResp {
  customers: ScrmCustomer[];
  nextPageToken: string;
  tabs: ScrmCustomerTabs;
  totalSize: number;
}

interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 客户列表（AIP-158/160/132）。 */
export const getCustomerList = (params: ScrmCustomerListReq) => {
  return requestClient.get<ScrmBaseResp<ScrmCustomerListResp>>(
    '/scrm-api/v1/customers',
    { params },
  );
};
