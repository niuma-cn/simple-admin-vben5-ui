import type {
  LoginOauthReq as GenOauthLoginReq,
  LoginOauthResp as GenOauthLoginResp,
  OauthProviderInfo as GenOauthProviderInfo,
  ListOauthProvidersReqParams,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseListResp } from '#/api/model/baseModel';

export type OauthProviderInfo = GenOauthProviderInfo & { version: number };
export type ListOauthProvidersReq = ListOauthProvidersReqParams;
export type ListOauthProvidersResp = BaseListResp<OauthProviderInfo>;
export type LoginOauthReq = GenOauthLoginReq;
export type RedirectInfo = GenOauthLoginResp;
export type RedirectResp = BaseDataResp<RedirectInfo>;
