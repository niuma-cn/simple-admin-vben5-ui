import type { BaseDataResp, BaseIDsReq, BaseResp } from '#/api/model/baseModel';
import type { StorageProviderInfo, ListStorageProvidersResp } from './model/storageProviderModel';
import type {
  ListStorageProvidersReqParams,
  UpdateStorageProviderReq as GenUpdateStorageProviderReq,
} from '#/api/generated/fileComponents';

import { requestClient } from '#/api/request';

const BASE = '/fms-api/v1/storage-providers';

export const getStorageProviderList = (params: ListStorageProvidersReqParams) =>
  requestClient.get<BaseDataResp<ListStorageProvidersResp>>(BASE, { params });

export const createStorageProvider = (params: StorageProviderInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateStorageProvider = (params: GenUpdateStorageProviderReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteStorageProvider = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getStorageProviderById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<StorageProviderInfo>>(`${BASE}/${params.id}`);
