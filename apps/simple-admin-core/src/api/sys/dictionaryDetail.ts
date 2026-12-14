import type { DictionaryDetailInfo as GenDictionaryDetailInfo } from '#/api/generated/coreComponents';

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
export type DictionaryDetailInfo = GenDictionaryDetailInfo & {
  version: number;
};

export type DictionaryDetailListResp = BaseListResp<DictionaryDetailInfo>;

/**
 * @description: Dictionary name request
 */

// 本地：生成类型为空对象（name 是 path 参数，不进 body），这里是前端组装 path 用的入参。
export interface DictionaryNameReq {
  name: string;
}

enum Api {
  CreateDictionaryDetail = '/sys-api/dictionary_detail/create',
  DeleteDictionaryDetail = '/sys-api/dictionary_detail/delete',
  GetDictionaryDetailByDictionaryName = '/sys-api/dict',
  GetDictionaryDetailById = '/sys-api/dictionary_detail',
  GetDictionaryDetailList = '/sys-api/dictionary_detail/list',
  UpdateDictionaryDetail = '/sys-api/dictionary_detail/update',
}

/**
 * @description: Get dictionary detail list
 */

export const getDictionaryDetailList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<DictionaryDetailListResp>>(
    Api.GetDictionaryDetailList,
    params,
  );
};

/**
 *  @description: Create a new dictionary detail
 */
export const createDictionaryDetail = (params: DictionaryDetailInfo) => {
  return requestClient.post<BaseResp>(Api.CreateDictionaryDetail, params);
};

/**
 *  @description: Update the dictionary detail
 */
export const updateDictionaryDetail = (params: DictionaryDetailInfo) => {
  return requestClient.post<BaseResp>(Api.UpdateDictionaryDetail, params);
};

/**
 *  @description: Delete dictionary details
 */
export const deleteDictionaryDetail = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeleteDictionaryDetail, params);
};

/**
 *  @description: Get dictionary detail By ID
 */
export const getDictionaryDetailById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<DictionaryDetailInfo>>(
    Api.GetDictionaryDetailById,
    params,
  );
};

/**
 *  @description: Get dictionary detail By Dictionary name
 */
export const GetDictionaryDetailByDictionaryName = (
  params: DictionaryNameReq,
) => {
  return requestClient.get<BaseDataResp<DictionaryDetailListResp>>(
    `${Api.GetDictionaryDetailByDictionaryName}/${params.name}`,
  );
};
