import type { DictionaryInfo as GenDictionaryInfo } from '#/api/generated/coreComponents';

import type {
  BaseDataResp,
  BaseIDReq,
  BaseIDsReq,
  BaseListReq,
  BaseListResp,
  BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：契约里 version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type DictionaryInfo = GenDictionaryInfo & {
  version: number;
};

export type DictionaryListResp = BaseListResp<DictionaryInfo>;

enum Api {
  CreateDictionary = '/sys-api/dictionary/create',
  DeleteDictionary = '/sys-api/dictionary/delete',
  GetDictionaryById = '/sys-api/dictionary',
  GetDictionaryList = '/sys-api/dictionary/list',
  UpdateDictionary = '/sys-api/dictionary/update',
}

/**
 * @description: Get dictionary list
 */

export const getDictionaryList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<DictionaryListResp>>(
    Api.GetDictionaryList,
    params,
  );
};

/**
 *  @description: Create a new dictionary
 */
export const createDictionary = (params: DictionaryInfo) => {
  return requestClient.post<BaseResp>(Api.CreateDictionary, params);
};

/**
 *  @description: Update the dictionary
 */
export const updateDictionary = (params: DictionaryInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateDictionary, params);
};

/**
 *  @description: Delete dictionarys
 */
export const deleteDictionary = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteDictionary, params);
};

/**
 *  @description: Get dictionary By ID
 */
export const getDictionaryById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<DictionaryInfo>>(
    Api.GetDictionaryById,
    params,
  );
};
