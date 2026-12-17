import type {
  DictionaryDetailInfo as GenDictionaryDetailInfo,
  ListDictionaryDetailsReqParams,
  ListDictionaryDetailsResp,
  ResolveDictionaryDetailResp,

  UpdateDictionaryDetailReq as GenUpdateDictionaryDetailReq,
} from '#/api/generated/coreComponents';
import type { BaseDataResp, BaseIDsReq, BaseListResp, BaseResp } from '#/api/model/baseModel';

import { requestClient } from '#/api/request';

export type DictionaryDetailInfo = GenDictionaryDetailInfo & { version: number };
export type DictionaryDetailListResp = BaseListResp<DictionaryDetailInfo>;

export interface DictionaryNameReq {
  name: string;
}

const BASE = '/sys-api/v1/dictionary-details';

export const getDictionaryDetailList = (params: ListDictionaryDetailsReqParams) =>
  requestClient.get<BaseDataResp<ListDictionaryDetailsResp>>(BASE, { params });

export const createDictionaryDetail = (params: DictionaryDetailInfo) =>
  requestClient.post<BaseResp>(BASE, params);

export const updateDictionaryDetail = (params: GenUpdateDictionaryDetailReq & { id: number }) =>
  requestClient.put<BaseResp>(`${BASE}/${params.id}`, params);

export const deleteDictionaryDetail = (params: BaseIDsReq) =>
  requestClient.post<BaseResp>(`${BASE}/deletions`, params);

export const getDictionaryDetailById = (params: { id: number }) =>
  requestClient.get<BaseDataResp<DictionaryDetailInfo>>(`${BASE}/${params.id}`);

export const GetDictionaryDetailByDictionaryName = (params: DictionaryNameReq) =>
  requestClient.get<BaseDataResp<ResolveDictionaryDetailResp>>(
    `/sys-api/v1/dictionaries/${encodeURIComponent(params.name)}`,
  );
