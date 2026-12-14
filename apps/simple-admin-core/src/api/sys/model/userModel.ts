import type {
  ChangePasswordReq as GenChangePasswordReq,
  LoginByEmailReq as GenLoginByEmailReq,
  LoginBySmsReq as GenLoginBySmsReq,
  LoginReq as GenLoginReq,
  LoginResp as GenLoginResp,
  RegisterByEmailReq as GenRegisterByEmailReq,
  RegisterBySmsReq as GenRegisterBySmsReq,
  RegisterReq as GenRegisterReq,
  ResetPasswordByEmailReq as GenResetPasswordByEmailReq,
  ResetPasswordBySmsReq as GenResetPasswordBySmsReq,
  SwitchSystemReq as GenSwitchSystemReq,
  SystemBrief as GenSystemBrief,
  UserInfo as GenUserInfo,
  UserInfoResp as GenUserInfoResp,
  UserProfileResp as GenUserProfileResp,
} from '#/api/generated/coreComponents';
import type { BaseListResp } from '#/api/model/baseModel';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 岗位多选字段契约为 positionId（与表单 fieldName 一致），手写的 positionIds 已废弃；
// version 生成可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type UserInfo = GenUserInfo & {
  version: number;
};

/**
 *  @description: User list response
 */

export type UserListResp = BaseListResp<UserInfo>;

export type UserProfile = GenUserProfileResp;

export type ChangePasswordReq = GenChangePasswordReq;

/**
 * @description: Login interface parameters
 */
export type LoginReq = GenLoginReq;

/**
 * @description: Login by email interface parameters
 */
export type LoginByEmailReq = GenLoginByEmailReq;

/**
 * @description: Login by sms interface parameters
 */
export type LoginBySmsReq = GenLoginBySmsReq;

/**
 * @description: Register interface parameters
 */
export type RegisterReq = GenRegisterReq;

/**
 * @description: Register by email interface parameters
 */
export type RegisterByEmailReq = GenRegisterByEmailReq;

/**
 * @description: Register by sms interface parameters
 */
export type RegisterBySmsReq = GenRegisterBySmsReq;

/**
 * @description: System brief（多系统方案：登录/切换响应中的可进系统摘要）
 */
export type SystemBrief = GenSystemBrief;

/**
 * @description: Switch system request（多系统方案：POST /user/switch_system）
 */
export type SwitchSystemReq = GenSwitchSystemReq;

/**
 * @description: Login interface return value
 */
export type LoginResp = GenLoginResp;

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
