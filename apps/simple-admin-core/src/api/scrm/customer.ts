import { requestClient } from '#/api/request';

/** SCRM 客户列表的负责人/协助人。 */
export interface ScrmCustomerFollowUser {
  account_id: number;
  avatar: string;
  name: string;
  wxwork_userid: string;
  yhid: number;
}

/** SCRM 客户列表项（与 service/scrm/api 契约一致）。 */
export interface ScrmCustomer {
  age: number;
  allocate_time: string;
  assistant: ScrmCustomerFollowUser;
  avatar: string;
  birthday: string;
  channel: string;
  create_time: string;
  customer_type: string;
  external_userid: string;
  follow_count: number;
  follow_users: ScrmCustomerFollowUser[];
  gender: number;
  grade: string;
  id: number;
  id_card: string;
  is_blacklist: number;
  is_public: number;
  last_follow_content: string;
  last_follow_time: string;
  location: string;
  name: string;
  next_follow_time: string;
  nickname: string;
  phone: string;
  profession: string;
  qq: string;
  realname: string;
  remark: string;
  salesperson_leader_name: string;
  salesperson_leader_yhid: number;
  salesperson_name: string;
  salesperson_yhid: number;
  school: string;
  stage_id: number;
  stage_name: string;
  tags: string[];
  unionid: string;
  username: string;
  wechat_remark: string;
}

export interface ScrmCustomerListReq {
  follow_user_id?: number;
  keyword?: string;
  limit?: number;
  page?: number;
  stage_id?: number;
  tab?: 'all' | 'assist' | 'mine';
}

export interface ScrmCustomerTabs {
  all: number;
  assist: number;
  mine: number;
}

export interface ScrmCustomerListResp {
  items: ScrmCustomer[];
  tabs: ScrmCustomerTabs;
  total: number;
}

interface ScrmBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 客户列表：分页 + 关键词/阶段/跟进人/分栏筛选。 */
export const getCustomerList = (params: ScrmCustomerListReq) => {
  return requestClient.post<ScrmBaseResp<ScrmCustomerListResp>>(
    '/scrm-api/customer/list',
    params,
  );
};
