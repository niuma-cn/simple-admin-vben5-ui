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
  SwitchSystemResp as GenSwitchSystemResp,
  SystemBrief as GenSystemBrief,
  UserInfo as GenUserInfo,
  GetUserInfoResp as GenUserInfoResp,
  GetUserProfileResp as GenUserProfileResp,
} from '#/api/generated/coreComponents';
import type { BaseListResp } from '#/api/model/baseModel';

export type UserInfo = GenUserInfo & { version: number };
export type UserListResp = BaseListResp<UserInfo>;
export type UserProfile = GenUserProfileResp;
export type ChangePasswordReq = GenChangePasswordReq;
export type LoginReq = GenLoginReq;
export type LoginByEmailReq = GenLoginByEmailReq;
export type LoginBySmsReq = GenLoginBySmsReq;
export type RegisterReq = GenRegisterReq;
export type RegisterByEmailReq = GenRegisterByEmailReq;
export type RegisterBySmsReq = GenRegisterBySmsReq;
export type SystemBrief = GenSystemBrief;
export type SwitchSystemReq = GenSwitchSystemReq;
export type SwitchSystemResp = GenSwitchSystemResp;
export type LoginResp = GenLoginResp;
export type GetUserInfoModel = GenUserInfoResp;
export type ResetByEmailInfo = GenResetPasswordByEmailReq;
export type ResetBySmsInfo = GenResetPasswordBySmsReq;
