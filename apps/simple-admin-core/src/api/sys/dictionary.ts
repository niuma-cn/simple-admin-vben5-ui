import type {
  DictionaryInfo as GenDictionaryInfo,
  ListDictionariesReqParams,
  ListDictionariesResp,
  UpdateDictionaryReq as GenUpdateDictionaryReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseListResp, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type DictionaryInfo = GenDictionaryInfo & { version: number };
export type DictionaryListResp = BaseListResp<DictionaryInfo>;

const BASE = '/sys-api/v1/dictionaries';

export const getDictionaryList = (params: ListDictionariesReqParams) =>
  requestClient.get<BaseDataResp<ListDictionariesResp>>(BASE, { params });

export const createDictionary = (params: DictionaryInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateDictionary = (params: GenUpdateDictionaryReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteDictionary = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getDictionaryById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<DictionaryInfo>>(`${BASE}/${params.id}`);
