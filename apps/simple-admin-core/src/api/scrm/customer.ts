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

/** 客户列表查询条件（键名与顺序对齐参考系统 /customer/list）。 */
export interface ScrmCustomerListReq {
  assistant_user_ids?: number[];
  create_time_end?: string;
  create_time_start?: string;
  follow_user_id?: number;
  follow_user_ids?: number[];
  keyword?: string;
  limit?: number;
  next_follow_end?: string;
  next_follow_start?: string;
  nickname?: string;
  page?: number;
  phone?: string;
  remark?: string;
  stage_id?: number;
  tab?: 'all' | 'assist' | 'mine';
  wxwork_add_user?: string;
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

/** 客户列表：对齐参考筛选（昵称/备注/手机号/阶段/创建时间区间/跟进人多选/添加人/协助人多选/下次跟进时间区间）+ 分栏。 */
export const getCustomerList = (params: ScrmCustomerListReq) => {
  return requestClient.post<ScrmBaseResp<ScrmCustomerListResp>>(
    '/scrm-api/customer/list',
    params,
  );
};
