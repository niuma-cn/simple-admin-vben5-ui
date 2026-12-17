import type {
  BaseDataResp,
  BaseIDsReq,
  BaseResp,
} from '#/api/model/baseModel';
import type {
  GetUserInfoModel,
  UserInfo,
  UserListResp,
  UserProfile,
} from './model/userModel';
import type {
  ChangePasswordReq,
  GetUserPermissionsResp,
  LoginByEmailReq,
  LoginBySmsReq,
  LoginReq,
  LoginResp,
  LogoutResp,
  RegisterByEmailReq,
  RegisterBySmsReq,
  RegisterReq,
  SwitchSystemReq,
  SwitchSystemResp,
  UpdateUserProfileReq,
  UpdateUserReq as GenUpdateUserReq,
  ListUsersReqParams,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

export type {
  ChangePasswordReq,
  GetUserInfoModel,
  LoginByEmailReq,
  LoginBySmsReq,
  LoginReq,
  LoginResp,
  SwitchSystemReq,
  UserInfo,
  UserListResp,
  UserProfile,
} from './model/userModel';


const BASE = '/sys-api/v1';

export const getUserList = (params: ListUsersReqParams) =>
  requestClient.get<BaseDataResp<UserListResp>>(`${BASE}/users`, { params });

export const createUser = (params: UserInfo) =>
  requestClient.post<BaseResp>(`${BASE}/users`, params);

export const updateUser = (params: GenUpdateUserReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/users/${params.id}`, params);

export const deleteUser = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/users/deletions`, params);

export const login = (params: LoginReq) =>
  requestClient.post<BaseDataResp<LoginResp>>(`${BASE}/sessions`, params);

export const loginByEmail = (params: LoginByEmailReq) =>
  requestClient.post<BaseDataResp<LoginResp>>(`${BASE}/sessions/email`, params);

export const loginBySms = (params: LoginBySmsReq) =>
  requestClient.post<BaseDataResp<LoginResp>>(`${BASE}/sessions/sms`, params);

export const register = (params: RegisterReq) =>
  requestClient.post<BaseResp>(`${BASE}/registrations`, params);

export const registerByEmail = (params: RegisterByEmailReq) =>
  requestClient.post<BaseResp>(`${BASE}/registrations/email`, params);

export const registerBySms = (params: RegisterBySmsReq) =>
  requestClient.post<BaseResp>(`${BASE}/registrations/sms`, params);

export const getUserInfo = () =>
  requestClient.get<BaseDataResp<GetUserInfoModel>>(`${BASE}/users/me`);

export const getPermCode = () =>
  requestClient.get<BaseDataResp<GetUserPermissionsResp>>(
    `${BASE}/users/me/permissions`,
  );

export const switchSystem = (params: SwitchSystemReq) =>
  requestClient.put<BaseDataResp<SwitchSystemResp>>(
    `${BASE}/users/me/system`,
    params,
  );

export const doLogout = () =>
  requestClient.delete<BaseDataResp<LogoutResp>>(`${BASE}/sessions/current`);

export const getUserProfile = () =>
  requestClient.get<BaseDataResp<UserProfile>>(`${BASE}/users/me/profile`);

export const updateProfile = (params: UpdateUserProfileReq) =>
  requestClient.put<BaseResp>(`${BASE}/users/me/profile`, params);

export const changePassword = (params: ChangePasswordReq) =>
  requestClient.put<BaseResp>(`${BASE}/users/me/password`, params);

export const resetPasswordByEmail = (params: Record<string, unknown>) =>
  requestClient.post<BaseResp>(`${BASE}/password-resets/email`, params);

export const resetPasswordBySms = (params: Record<string, unknown>) =>
  requestClient.post<BaseResp>(`${BASE}/password-resets/sms`, params);
