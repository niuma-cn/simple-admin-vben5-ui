import { requestClient } from '#/api/request';

import {
  fromCoreId,
  fromCoreList,
  fromCoreTime,
  toCoreId,
  toCorePage,
} from './core';
import {
  type BaseDataResp,
  type BaseListReq,
  type BaseResp,
  type BaseUUIDReq,
  type BaseUUIDsReq,
} from '../model/baseModel';
import {
  type ChangePasswordReq,
  type GetUserInfoModel,
  type LoginByEmailReq,
  type LoginBySmsReq,
  type LoginReq,
  type LoginResp,
  type RegisterByEmailReq,
  type RegisterBySmsReq,
  type RegisterReq,
  type ResetByEmailInfo,
  type ResetBySmsInfo,
  type UserInfo,
  type UserListResp,
  type UserProfile,
} from './model/userModel';

enum Api {
  ChangePassword = '/sys-api/user/change_password',
  LoginByEmail = '/sys-api/user/login_by_email',
  LoginBySms = '/sys-api/user/login_by_sms',
  Profile = '/sys-api/user/profile',
  Register = '/sys-api/user/register',
  RegisterByEmail = '/sys-api/user/register_by_email',
  RegisterBySms = '/sys-api/user/register_by_sms',
  ResetPasswordByEmail = '/sys-api/user/reset_password_by_email',
  ResetPasswordBySms = '/sys-api/user/reset_password_by_sms',
}

/** Core 平台用户相关接口 */
enum CoreApi {
  UserInfoCreate = '/system/user/info/create',
  UserInfoDelete = '/system/user/info/delete',
  UserInfoIndex = '/system/user/info/index',
  UserInfoRead = '/system/user/info/read',
  UserInfoUpdate = '/system/user/info/update',
  UserRoleIndex = '/system/user/role/index',
  UserRoleMultiUpdate = '/system/user/role/multi-update',
  UserDeptMultiCreate = '/system/user/dept/multi-create',
  UserDeptMultiDelete = '/system/user/dept/multi-delete',
  Login = '/system/user/self/login',
  SelfRead = '/system/user/self/read',
  SelfUpdate = '/system/user/self/update',
  SelfChangePwd = '/system/user/self/change-pwd',
  SelfLogout = '/system/user/self/logout',
}

/** Core 角色信息 */
interface CoreRoleInfo {
  id?: number | string;
  name?: string;
  code?: string;
}

/** Core 部门信息 */
interface CoreDeptInfo {
  id?: number | string;
  name?: string;
}

/** Core 用户信息 */
interface CoreUserInfo {
  userID?: number | string;
  userName?: string;
  nickName?: string;
  email?: null | string;
  phone?: null | string;
  headImg?: string;
  status?: number;
  sex?: number;
  createdTime?: number | string;
  roles?: CoreRoleInfo[];
  depts?: CoreDeptInfo[];
}

/** Core 用户列表响应 */
interface CoreUserIndexResp {
  list?: CoreUserInfo[];
  total?: number | string;
}

/** Core 用户登录响应 */
interface CoreLoginResp {
  info: CoreUserInfo;
  roles: CoreRoleInfo[];
  token: {
    accessToken: string;
    accessExpire: number;
    refreshAfter: number;
  };
}

/** Core 用户创建响应 */
interface CoreUserCreateResp {
  userID?: number | string;
}

/** 页面用户列表查询参数 */
interface UserListReq extends BaseListReq {
  departmentId?: number;
  description?: string;
  email?: string;
  mobile?: string;
  nickname?: string;
  roleIds?: number[];
  username?: string;
}

/** 把 Core 用户信息转换为页面模型 */
function mapCoreUser(user: CoreUserInfo): UserInfo {
  const firstDept = user.depts?.[0];
  const roleIds = (user.roles ?? [])
    .map((role) => fromCoreId(role.id))
    .filter((id): id is number => id !== undefined);

  return {
    id: toCoreId(user.userID),
    createdAt: fromCoreTime(user.createdTime),
    status: user.status,
    username: user.userName,
    nickname: user.nickName || user.userName,
    mobile: user.phone ?? undefined,
    email: user.email ?? undefined,
    roleIds,
    departmentId: fromCoreId(firstDept?.id),
    avatar: user.headImg || undefined,
  };
}

/** 绑定用户的部门 */
async function bindUserDepts(
  userID: string,
  deptIDs: string[],
): Promise<BaseResp> {
  if (deptIDs.length === 0) {
    return { code: 0, msg: 'success' };
  }
  return requestClient.post<BaseResp>(CoreApi.UserDeptMultiCreate, {
    userID,
    deptIDs,
  });
}

/** 获取用户列表 */
export async function getUserList(
  params: UserListReq,
): Promise<BaseDataResp<UserListResp>> {
  const req: Record<string, any> = {
    page: toCorePage(params.page, params.pageSize),
    withRoles: true,
    withDepts: true,
  };
  if (params.username) req.userName = params.username;
  if (params.nickname) req.nickName = params.nickname;
  if (params.mobile) req.phone = params.mobile;
  if (params.email) req.email = params.email;
  if (params.departmentId !== undefined) {
    req.deptID = toCoreId(params.departmentId);
  }

  const resp = await requestClient.post<BaseDataResp<CoreUserIndexResp>>(
    CoreApi.UserInfoIndex,
    req,
  );
  const data = resp.data ?? {};
  return {
    code: resp.code,
    msg: resp.msg,
    data: fromCoreList(data.list, data.total, mapCoreUser),
  };
}

/** 创建用户 */
export async function createUser(params: UserInfo): Promise<BaseResp> {
  const resp = await requestClient.post<BaseDataResp<CoreUserCreateResp>>(
    CoreApi.UserInfoCreate,
    {
      info: {
        userName: params.username,
        password: params.password,
        nickName: params.nickname,
        email: params.email || undefined,
        phone: params.mobile || undefined,
        status: params.status ?? 1,
        role: params.roleIds?.[0],
      },
      roleIDs: params.roleIds ?? [],
    },
  );
  if (resp.code !== 0) {
    return { code: resp.code, msg: resp.msg };
  }

  const userID = toCoreId(resp.data?.userID);
  if (userID && params.departmentId !== undefined) {
    const deptResp = await bindUserDepts(userID, [
      toCoreId(params.departmentId) as string,
    ]);
    if (deptResp.code !== 0) {
      return deptResp;
    }
  }
  return { code: 0, msg: resp.msg || 'success' };
}

/** 更新用户基础信息、角色和部门 */
export async function updateUser(params: UserInfo): Promise<BaseResp> {
  const userID = toCoreId(params.id);
  if (!userID) {
    return { code: -1, msg: '用户 ID 不能为空' };
  }

  const currentResp = await requestClient.post<BaseDataResp<CoreUserInfo>>(
    CoreApi.UserInfoRead,
    { userID, withRoles: true, withDepts: true },
  );
  if (currentResp.code !== 0) {
    return { code: currentResp.code, msg: currentResp.msg };
  }
  const current = currentResp.data ?? {};

  if (params.roleIds !== undefined) {
    const roleResp = await requestClient.post<BaseResp>(
      CoreApi.UserRoleMultiUpdate,
      { userID, roleIDs: params.roleIds },
    );
    if (roleResp.code !== 0) {
      return roleResp;
    }
  }

  const info: Record<string, any> = {
    userID,
    // Core 更新逻辑会无条件写入 Sex，这里显式带回旧值。
    sex: current.sex || 1,
  };
  if (params.username !== undefined) info.userName = params.username;
  if (params.nickname !== undefined) info.nickName = params.nickname;
  if (params.status !== undefined) info.status = params.status;
  if (params.email !== undefined) info.email = params.email;
  if (params.mobile !== undefined) info.phone = params.mobile;
  if (params.roleIds !== undefined) info.role = params.roleIds[0] ?? 0;

  const updateResp = await requestClient.post<BaseResp>(
    CoreApi.UserInfoUpdate,
    info,
  );
  if (updateResp.code !== 0) {
    return updateResp;
  }

  if (params.departmentId !== undefined) {
    const currentDeptIDs = (current.depts ?? [])
      .map((dept) => toCoreId(dept.id))
      .filter((id): id is string => !!id);
    const nextDeptID = toCoreId(params.departmentId);
    const removeIDs = currentDeptIDs.filter((id) => id !== nextDeptID);
    if (removeIDs.length > 0) {
      const removeResp = await requestClient.post<BaseResp>(
        CoreApi.UserDeptMultiDelete,
        { userID, deptIDs: removeIDs },
      );
      if (removeResp.code !== 0) {
        return removeResp;
      }
    }
    if (nextDeptID && !currentDeptIDs.includes(nextDeptID)) {
      const addResp = await bindUserDepts(userID, [nextDeptID]);
      if (addResp.code !== 0) {
        return addResp;
      }
    }
  }
  return { code: 0, msg: updateResp.msg || 'success' };
}

/** 删除用户 */
export async function deleteUser(
  params: BaseUUIDsReq,
): Promise<BaseResp> {
  for (const id of params.ids) {
    const resp = await requestClient.post<BaseResp>(CoreApi.UserInfoDelete, {
      userID: toCoreId(id),
    });
    if (resp.code !== 0) {
      return resp;
    }
  }
  return { code: 0, msg: 'success' };
}

/** 获取单个用户信息 */
export async function getUserById(
  params: BaseUUIDReq,
): Promise<BaseDataResp<UserInfo>> {
  const resp = await requestClient.post<BaseDataResp<CoreUserInfo>>(
    CoreApi.UserInfoRead,
    {
      userID: toCoreId(params.id),
      withRoles: true,
      withDepts: true,
    },
  );
  return {
    code: resp.code,
    msg: resp.msg,
    data: resp.data ? mapCoreUser(resp.data) : ({} as UserInfo),
  };
}

/** 登录 Core 平台并转换为当前前端的登录响应 */
export async function login(
  params: LoginReq,
): Promise<BaseDataResp<LoginResp>> {
  const resp = await requestClient.post<BaseDataResp<CoreLoginResp>>(
    CoreApi.Login,
    {
      account: params.username,
      pwdType: 1,
      password: params.password,
      loginType: 'pwd',
      code: params.captcha || undefined,
      codeID: params.captchaId || undefined,
    },
  );
  if (resp.code !== 0) {
    throw new Error(resp.msg);
  }
  return {
    code: 0,
    msg: resp.msg,
    data: {
      userId: resp.data.info.userID ?? '',
      token: resp.data.token.accessToken,
      expire: resp.data.token.accessExpire,
    },
  };
}

/** 登录 by email（Core 适配尚未启用） */
export function loginByEmail(params: LoginByEmailReq) {
  return requestClient.post<BaseDataResp<LoginResp>>(Api.LoginByEmail, params);
}

/** 登录 by sms（Core 适配尚未启用） */
export function loginBySms(params: LoginBySmsReq) {
  return requestClient.post<BaseDataResp<LoginResp>>(Api.LoginBySms, params);
}

/** 注册（Core 适配尚未启用） */
export function register(params: RegisterReq) {
  return requestClient.post<BaseResp>(Api.Register, params);
}

/** 邮箱注册（Core 适配尚未启用） */
export function registerByEmail(params: RegisterByEmailReq) {
  return requestClient.post<BaseResp>(Api.RegisterByEmail, params);
}

/** 短信注册（Core 适配尚未启用） */
export function registerBySms(params: RegisterBySmsReq) {
  return requestClient.post<BaseResp>(Api.RegisterBySms, params);
}

/** 获取 Core 用户信息与角色列表 */
export async function getUserInfo(): Promise<
  BaseDataResp<GetUserInfoModel>
> {
  const userResp = await requestClient.post<BaseDataResp<CoreUserInfo>>(
    CoreApi.SelfRead,
    { withRoles: true, withDepts: true },
  );
  if (userResp.code !== 0) {
    throw new Error(userResp.msg);
  }
  const roleResp = await requestClient.post<
    BaseDataResp<{ list: CoreRoleInfo[] }>
  >(CoreApi.UserRoleIndex, { userID: userResp.data.userID });
  if (roleResp.code !== 0) {
    throw new Error(roleResp.msg);
  }
  const roles = roleResp.data?.list || [];
  return {
    code: 0,
    msg: userResp.msg,
    data: {
      userId: userResp.data.userID ?? '',
      username: userResp.data.userName ?? '',
      nickname: userResp.data.nickName || userResp.data.userName || '',
      avatar: userResp.data.headImg || '',
      homePath: '/dashboard',
      roles: roles.map((role) => role.code || '').filter(Boolean),
      roleName: roles.map((role) => role.name || '').filter(Boolean),
      departmentName: userResp.data.depts?.[0]?.name || '',
      realName: userResp.data.nickName || userResp.data.userName || '',
    },
  };
}

/** 获取权限码（Core 使用菜单接口，暂返回空数组） */
export function getPermCode(): Promise<BaseDataResp<string[]>> {
  return Promise.resolve({ code: 0, msg: 'success', data: [] });
}

/** 退出登录（服务端登出失败不阻塞前端清理） */
export async function doLogout(): Promise<BaseResp> {
  await requestClient.post<BaseResp>(CoreApi.SelfLogout, {});
  return { code: 0, msg: 'success' };
}

/** 获取个人资料 */
export async function getUserProfile(): Promise<
  BaseDataResp<UserProfile>
> {
  const resp = await requestClient.post<BaseDataResp<CoreUserInfo>>(
    CoreApi.SelfRead,
    {},
  );
  return {
    code: resp.code,
    msg: resp.msg,
    data: {
      avatar: resp.data?.headImg || '',
      nickname: resp.data?.nickName || '',
      email: resp.data?.email || '',
      mobile: resp.data?.phone || '',
    },
  };
}

/** 更新个人资料 */
export async function updateProfile(params: UserProfile): Promise<BaseResp> {
  const currentResp = await requestClient.post<BaseDataResp<CoreUserInfo>>(
    CoreApi.SelfRead,
    {},
  );
  const current = currentResp.data;
  return requestClient.post<BaseResp>(CoreApi.SelfUpdate, {
    userID: current?.userID,
    userName: current?.userName,
    nickName: params.nickname,
    email: params.email,
    phone: params.mobile,
    sex: current?.sex || 1,
  });
}

/** 修改当前用户密码 */
export function changePassword(params: ChangePasswordReq) {
  return requestClient.post<BaseResp>(CoreApi.SelfChangePwd, {
    type: 'pwd',
    oldPassword: params.oldPassword,
    password: params.newPassword,
  });
}

/** 邮箱找回密码（Core 适配尚未启用） */
export function resetPasswordByEmail(params: ResetByEmailInfo) {
  return requestClient.post<BaseResp>(Api.ResetPasswordByEmail, params);
}

/** 短信找回密码（Core 适配尚未启用） */
export function resetPasswordBySms(params: ResetBySmsInfo) {
  return requestClient.post<BaseResp>(Api.ResetPasswordBySms, params);
}
