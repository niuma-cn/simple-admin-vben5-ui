import type {
  LoginResp,
  OauthLoginReq as GenOauthLoginReq,
  OauthProviderInfo as GenOauthProviderInfo,
  RedirectResp as GenRedirectResp,
} from '#/api/generated/coreComponents';
import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseListResp,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type OauthLoginReq = GenOauthLoginReq;

// 本地：契约里 version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type OauthProviderInfo = GenOauthProviderInfo & {
  version: number;
};

export type OauthProviderListResp = BaseListResp<OauthProviderInfo>;

/** OAuth 授权跳转地址；契约里 URL 为大写字段名，保持生成形状。 */
export type RedirectInfo = GenRedirectResp;

/** 登录跳转响应：契约无此包装，套本地响应壳（生成文件只有裸 RedirectInfo）。 */
export type RedirectResp = BaseDataResp<RedirectInfo>;

enum Api {
  CreateOauthProvider = '/sys-api/oauth_provider/create',
  DeleteOauthProvider = '/sys-api/oauth_provider/delete',
  GetOauthProviderById = '/sys-api/oauth_provider',
  GetOauthProviderList = '/sys-api/oauth_provider/list',
  OauthLogin = '/sys-api/oauth/login',
  OauthLoginCallback = '/sys-api/oauth/login/callback',
  UpdateOauthProvider = '/sys-api/oauth_provider/update',
}

/**
 * @description: Get oauth provider list
 */

export const getOauthProviderList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<OauthProviderListResp>>(
    Api.GetOauthProviderList,
    params,
  );
};

/**
 *  @description: Create a new oauth provider
 */
export const createOauthProvider = (params: OauthProviderInfo) => {
  return requestClient.post<BaseResp>(Api.CreateOauthProvider, params);
};

/**
 *  @description: Update the oauth provider
 */
export const updateOauthProvider = (params: OauthProviderInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateOauthProvider, params);
};

/**
 *  @description: Delete oauth providers
 */
export const deleteOauthProvider = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteOauthProvider, params);
};

/**
 *  @description: Get oauth provider By ID
 */
export const getOauthProviderById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<OauthProviderInfo>>(
    Api.GetOauthProviderById,
    params,
  );
};

/**
 *  author: Ryan Su
 *  @description: oauth log in
 */
export const oauthLogin = (params: OauthLoginReq) => {
  return requestClient.post<RedirectResp>(Api.OauthLogin, params);
};

/**
 *  author: Ryan Su
 *  @description: oauth log in callback
 */
export const oauthLoginCallback = (URL: string) => {
  return requestClient.get<LoginResp>(Api.OauthLoginCallback + URL);
};
