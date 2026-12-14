import type { TokenInfo, TokenListResp } from './model/tokenModel';

import type {
  PlatformTokenDeleteReq as GenPlatformTokenDeleteReq,
  PlatformTokenListReq as GenPlatformTokenListReq,
  PlatformTokenUpdateReq as GenPlatformTokenUpdateReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseListReq, BaseResp, BaseUUIDReq, BaseUUIDsReq } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

enum Api {
  CreateToken = '/sys-api/token/create',
  DeleteToken = '/sys-api/token/delete',
  GetTokenById = '/sys-api/token',
  GetTokenList = '/sys-api/token/list',
  Logout = '/sys-api/token/logout',
  PlatformTokenDelete = '/sys-api/platform/token/delete',
  PlatformTokenList = '/sys-api/platform/token/list',
  PlatformTokenUpdate = '/sys-api/platform/token/update',
  UpdateToken = '/sys-api/token/update',
}

export type PlatformTokenListReq = GenPlatformTokenListReq;

export type PlatformTokenDeleteReq = GenPlatformTokenDeleteReq;

export type PlatformTokenUpdateReq = GenPlatformTokenUpdateReq;

/**
 * @description: Get token list
 */

export const getTokenList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<TokenListResp>>(
    Api.GetTokenList,
    params,
  );
};

/**
 *  @description: Create a new token
 */
export const createToken = (params: TokenInfo) => {
  return requestClient.post<BaseResp>(Api.CreateToken, params);
};

/**
 *  @description: Update the token
 */
export const updateToken = (params: TokenInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateToken, params);
};

/**
 *  @description: Delete tokens
 */
export const deleteToken = (params: BaseUUIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteToken, params);
};

/**
 *  @description: Get token By ID
 */
export const getTokenById = (params: BaseUUIDReq) => {
  return requestClient.post<BaseDataResp<TokenInfo>>(Api.GetTokenById, params);
};

/**
 *  @description: Force user log out
 */

export const logout = (id: string) => requestClient.post(Api.Logout, { id });

// ============ 平台令牌管理（跨系统，仅主系统超管可用）============

export const getPlatformTokenList = (params: PlatformTokenListReq) => {
  return requestClient.post<BaseDataResp<TokenListResp>>(
    Api.PlatformTokenList,
    params,
  );
};

export const updatePlatformToken = (params: PlatformTokenUpdateReq) => {
  return requestClient.post<BaseResp>(Api.PlatformTokenUpdate, params);
};

export const deletePlatformToken = (params: PlatformTokenDeleteReq) => {
  return requestClient.post<BaseResp>(Api.PlatformTokenDelete, params);
};
