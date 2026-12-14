import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  // 手写：契约登录是 POST /user/login → LoginReq（captcha/captchaId 必填），本类型是 /auth/login 的可选参数，字段不重合。
  export interface LoginParams {
    password?: string;
    username?: string;
  }

  /** 登录接口返回值 */
  // 手写：本类型用 accessToken，契约 LoginResp 用 token 且带 userId/systemId/systems，互不兼容。
  export interface LoginResult {
    accessToken: string;
  }

  // 手写：/auth/refresh 不在 .api 契约里，无生成类型；形状只为 request.ts 读 resp.data。
  export interface RefreshTokenResult {
    data: string;
    status: number;
  }
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.LoginResult>('/auth/login', data, {
    withCredentials: true,
  });
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>(
    '/auth/refresh',
    null,
    {
      withCredentials: true,
    },
  );
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return baseRequestClient.post('/auth/logout', null, {
    withCredentials: true,
  });
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.get<string[]>('/auth/codes');
}
