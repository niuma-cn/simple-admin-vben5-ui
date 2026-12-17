import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type { ConfigurationInfo, ListConfigurationsReq } from './model/configurationModel';
import type {
  ListConfigurationsResp as GenListConfigurationsResp,
  ListSystemConfigurationsResp,

  UpdateConfigurationReq as GenUpdateConfigurationReq,
} from '#/api/generated/coreComponents';

import { requestClient } from '#/api/request';

const BASE = '/sys-api/v1/configurations';

export type { ConfigurationInfo, ConfigurationListResp, ListConfigurationsReq } from './model/configurationModel';

export const getConfigurationList = (params: ListConfigurationsReq) =>
  requestClient.get<BaseDataResp<GenListConfigurationsResp>>(BASE, { params });

export const getPublicSystemConfigurationList = () =>
  requestClient.get<BaseDataResp<ListSystemConfigurationsResp>>(`${BASE}/system`);

export const createConfiguration = (params: ConfigurationInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateConfiguration = (params: GenUpdateConfigurationReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteConfiguration = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getConfigurationById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<ConfigurationInfo>>(`${BASE}/${params.id}`);
