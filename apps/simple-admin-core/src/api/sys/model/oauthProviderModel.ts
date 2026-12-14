import type {
  OauthLoginReq as GenOauthLoginReq,
  OauthProviderInfo as GenOauthProviderInfo,
  RedirectResp as GenRedirectResp,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseListResp } from '#/api/model/baseModel';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 生成类型里 version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type OauthProviderInfo = GenOauthProviderInfo & {
  version: number;
};

/**
 *  @description: OauthProvider list response
 */

export type OauthProviderListResp = BaseListResp<OauthProviderInfo>;

/**
 *  author: Ryan Su
 *  @description: Oauth log in request parameters
 */
export type OauthLoginReq = GenOauthLoginReq;

/**
 *  author: Ryan Su
 *  @description: redirect information
 */
export type RedirectInfo = GenRedirectResp;

/**
 *  author: Ryan Su
 *  @description: redirect response
 */
export type RedirectResp = BaseDataResp<RedirectInfo>;
