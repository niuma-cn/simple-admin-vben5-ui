import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type { ApiInfo } from './model/apiModel';
import type {
  DeletePlatformApiReq as GenPlatformApiDeleteReq,
  ListApisReqParams as GenListApisReqParams,
  ListApisResp as GenListApisResp,
  ListPlatformApisReqParams as GenListPlatformApisReqParams,
  ListPlatformApisResp as GenListPlatformApisResp,
  UpdateApiReq as GenUpdateApiReq,
  UpdatePlatformApiReq as GenUpdatePlatformApiReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

// 旧名称保留给视图层。
export type ListPlatformApisReq = GenListPlatformApisReqParams;
export type DeletePlatformApiReq = GenPlatformApiDeleteReq;

const Api = {
  Base: '/sys-api/v1/apis',
  PlatformBase: '/sys-api/v1/platform/apis',
};

export const getApiList = (params: GenListApisReqParams) =>
  requestClient.get<BaseDataResp<GenListApisResp>>(Api.Base, { params });

export const createApi = (params: ApiInfo) =>
  requestClient.post<BaseResp>(Api.Base, params);

export const updateApi = (params: GenUpdateApiReq & { id: number }) =>
  requestClient.put<BaseResp>(`${Api.Base}/${params.id}`, params);

export const deleteApi = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${Api.Base}/deletions`, params);

export const getPlatformApiList = (params: ListPlatformApisReq) =>
  requestClient.get<BaseDataResp<GenListPlatformApisResp>>(Api.PlatformBase, { params });

export const createPlatformApi = (params: ApiInfo) =>
  requestClient.post<BaseResp>(Api.PlatformBase, params);

export const updatePlatformApi = (
  params: GenUpdatePlatformApiReq & { id: number },
) =>
  requestClient.put<BaseResp>(`${Api.PlatformBase}/${params.id}`, params);

export const deletePlatformApi = (params: DeletePlatformApiReq) =>
  requestClient.post<BaseResp>(`${Api.PlatformBase}/deletions`, params);
