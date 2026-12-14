import type {
  ChangePasswordReq,
  LoginByEmailReq,
  LoginBySmsReq,
  LoginReq,
  LoginResp,
  RegisterByEmailReq,
  RegisterBySmsReq,
  RegisterReq,
  ResetPasswordByEmailReq as GenResetPasswordByEmailReq,
  ResetPasswordBySmsReq as GenResetPasswordBySmsReq,
  SwitchSystemReq,
  UserInfo as GenUserInfo,
  UserInfoResp as GenUserInfoResp,
  UserProfileResp as GenUserProfileResp,
} from '#/api/generated/coreComponents';
import { requestClient } from '#/api/request';

import {
  type BaseDataResp,
  type BaseListReq,
  type BaseListResp,
  type BaseResp,
  type BaseUUIDReq,
  type BaseUUIDsReq,
} from '../model/baseModel';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：岗位多选字段契约为 positionId（与表单 fieldName 一致），旧手写 positionIds 已废弃；
// version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type UserInfo = GenUserInfo & {
  version: number;
};

export type UserListResp = BaseListResp<UserInfo>;

export type UserProfile = GenUserProfileResp;

/**
 * @description: Get user information return value
 */
export type GetUserInfoModel = GenUserInfoResp;

/**
 * @description: Reset password by email request
 */

export type ResetByEmailInfo = GenResetPasswordByEmailReq;

/**
 * @description: Reset password by sms request
 */

export type ResetBySmsInfo = GenResetPasswordBySmsReq;

enum Api {
  ChangePassword = '/sys-api/user/change_password',
  CreateUser = '/sys-api/user/create',
  DeleteUser = '/sys-api/user/delete',
  GetPermCode = '/sys-api/user/perm',
  GetUserById = '/sys-api/user',
  GetUserInfo = '/sys-api/user/info',
  GetUserList = '/sys-api/user/list',
  Login = '/sys-api/user/login',
  LoginByEmail = '/sys-api/user/login_by_email',
  LoginBySms = '/sys-api/user/login_by_sms',
  Logout = '/sys-api/user/logout',
  Profile = '/sys-api/user/profile',
  Register = '/sys-api/user/register',
  RegisterByEmail = '/sys-api/user/register_by_email',
  RegisterBySms = '/sys-api/user/register_by_sms',
  ResetPasswordByEmail = '/sys-api/user/reset_password_by_email',
  ResetPasswordBySms = '/sys-api/user/reset_password_by_sms',
  SwitchSystem = '/sys-api/user/switch_system',
  UpdateUser = '/sys-api/user/update',
}

/**
 * @description: Get user list
 */

export const getUserList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<UserListResp>>(
    Api.GetUserList,
    params,
  );
};

/**
 *  @description: Create a new user
 */
export const createUser = (params: UserInfo) => {
  return requestClient.post<BaseResp>(Api.CreateUser, params);
};

/**
 *  @description: Update the user
 */
export const updateUser = (params: UserInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateUser, params);
};

/**
 *  @description: Delete users
 */
export const deleteUser = (params: BaseUUIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteUser, params);
};

/**
 *  @description: Get user By ID
 */
export const getUserById = (params: BaseUUIDReq) => {
  return requestClient.post<BaseDataResp<UserInfo>>(Api.GetUserById, params);
};

/**
 * @description: User login api
 */
export function login(params: LoginReq) {
  return requestClient.post<BaseDataResp<LoginResp>>(Api.Login, params);
}

/**
 * @description: User login by email api
 */
export function loginByEmail(params: LoginByEmailReq) {
  return requestClient.post<BaseDataResp<LoginResp>>(Api.LoginByEmail, params);
}

/**
 * @description: User login by sms api
 */
export function loginBySms(params: LoginBySmsReq) {
  return requestClient.post<BaseDataResp<LoginResp>>(Api.LoginBySms, params);
}

/**
 * @description: User register api
 */
export function register(params: RegisterReq) {
  return requestClient.post<BaseResp>(Api.Register, params);
}

/**
 * @description: User register by email api
 */
export function registerByEmail(params: RegisterByEmailReq) {
  return requestClient.post<BaseResp>(Api.RegisterByEmail, params);
}

/**
 * @description: User register by Sms api
 */
export function registerBySms(params: RegisterBySmsReq) {
  return requestClient.post<BaseResp>(Api.RegisterBySms, params);
}

/**
 * @description: Get user's basic info
 */

export function getUserInfo() {
  return requestClient.get<BaseDataResp<GetUserInfoModel>>(Api.GetUserInfo);
}

export function getPermCode() {
  return requestClient.get<BaseDataResp<string[]>>(Api.GetPermCode);
}

/**
 * @description: Switch current session system（多系统方案：换签新 token，旧 token 并存）
 */
export function switchSystem(params: SwitchSystemReq) {
  return requestClient.post<BaseDataResp<LoginResp>>(Api.SwitchSystem, params);
}

export function doLogout() {
  return requestClient.get(Api.Logout);
}

/**
 *  author: Ryan Su
 *  @description: Get user profile
 */
export function getUserProfile() {
  return requestClient.get<BaseDataResp<UserProfile>>(Api.Profile);
}

/**
 *  author: Ryan Su
 *  @description: update user profile
 */
export function updateProfile(params: UserProfile) {
  return requestClient.post<BaseResp>(Api.Profile, params);
}

/**
 *  author: Ryan Su
 *  @description: change user password
 */

export function changePassword(params: ChangePasswordReq) {
  return requestClient.post<BaseResp>(Api.ChangePassword, params);
}

/**
 *  author: Ryan Su
 *  @description: reset user password by email
 */

export function resetPasswordByEmail(params: ResetByEmailInfo) {
  return requestClient.post<BaseResp>(Api.ResetPasswordByEmail, params);
}

/**
 *  author: Ryan Su
 *  @description: reset user password by email
 */

export function resetPasswordBySms(params: ResetBySmsInfo) {
  return requestClient.post<BaseResp>(Api.ResetPasswordBySms, params);
}
