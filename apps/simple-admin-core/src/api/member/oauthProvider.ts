import type {
  OauthProviderInfo as OauthProviderInfoGen,
  OauthProviderListResp as OauthProviderListRespGen,
} from '#/api/generated/memberComponents';

import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/member/api/member.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名沿用既有类型名，视图层无需改动。
// 本地：契约里 version 可选，更新须回传乐观锁版本，收窄为必填。
export type OauthProviderInfo = OauthProviderInfoGen & { version: number };
export type OauthProviderListResp = OauthProviderListRespGen;

enum Api {
  CreateOauthProvider = '/mms-api/oauth_provider/create',
  DeleteOauthProvider = '/mms-api/oauth_provider/delete',
  GetOauthProviderById = '/mms-api/oauth_provider',
  GetOauthProviderList = '/mms-api/oauth_provider/list',
  UpdateOauthProvider = '/mms-api/oauth_provider/update',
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
