import type { BaseListResp } from '#/api/model/baseModel';

/**
 *  @description: User info response
 */
export interface UserInfo {
  id?: string;
  createdAt?: number;
  updatedAt?: number;
  status?: number;
  username?: string;
  nickname?: string;
  password?: string;
  description?: string;
  homePath?: string;
  roleIds?: number[];
  mobile?: string;
  email?: string;
  avatar?: string;
  departmentId?: number;
  positionIds?: number[];
  expiredAt?: number;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: User list response
 */

export type UserListResp = BaseListResp<UserInfo>;

export interface UserProfile {
  avatar: string;
  nickname: string;
  email: string;
  mobile: string;
}

export interface ChangePasswordReq {
  oldPassword: string;
  newPassword: string;
}

/**
 * @description: Login interface parameters
 */
export interface LoginReq {
  username: string;
  password: string;
  captcha: string;
  captchaId: string;
  // 目标系统编码（多系统方案 §4.4，可选：不传/空 = 默认系统）
  systemCode?: string;
}

/**
 * @description: Login by email interface parameters
 */
export interface LoginByEmailReq {
  email: string;
  captcha: string;
}

/**
 * @description: Login by sms interface parameters
 */
export interface LoginBySmsReq {
  phoneNumber: string;
  captcha: string;
}

/**
 * @description: Register interface parameters
 */
export interface RegisterReq {
  username: string;
  password: string;
  email: string;
  captcha: string;
  captchaId: string;
}

/**
 * @description: Register by email interface parameters
 */
export interface RegisterByEmailReq {
  username: string;
  password: string;
  email: string;
  captcha: string;
}

/**
 * @description: Register by sms interface parameters
 */
export interface RegisterBySmsReq {
  username: string;
  password: string;
  phoneNumber: string;
  captcha: string;
}

/**
 * @description: System brief（多系统方案：登录/切换响应中的可进系统摘要）
 */
export interface SystemBrief {
  id: number;
  code: string;
  name: string;
}

/**
 * @description: Switch system request（多系统方案：POST /user/switch_system）
 */
export interface SwitchSystemReq {
  systemId: number;
}

/**
 * @description: Login interface return value
 */
export interface LoginResp {
  userId: number | string;
  token: string;
  expire?: number;
  // 当前会话的语境系统 id（多系统方案 §4.4；旧后端无此字段）
  systemId?: number;
  // 当前用户可进入的全部启用系统（供顶栏切换器渲染）
  systems?: SystemBrief[];
}

/**
 * @description: Get user information return value
 */
export interface GetUserInfoModel {
  // 用户id
  userId: number | string;
  // 用户名
  username: string;
  // 昵称
  nickname: string;
  // 头像
  avatar: string;
  // 介绍
  desc?: string;
  // 用户首页
  homePath: string;
  // 用户角色
  roles?: string[];
  // 用户角色名称
  roleName: string[];
  // 部门名称
  departmentName?: string;
  // 可进系统（多系统方案：api 层聚合 ListUserSystems；F5 后刷新切换器数据）
  systems?: SystemBrief[];
  // 真实名称
  realName?: string;
}

/**
 * @description: Reset password by email request
 */

export interface ResetByEmailInfo {
  email: string;
  captcha: string;
  password: string;
}

/**
 * @description: Reset password by sms request
 */

export interface ResetBySmsInfo {
  phoneNumber: string;
  captcha: string;
  password: string;
}
