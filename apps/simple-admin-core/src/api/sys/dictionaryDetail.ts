import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

import { fromCoreList, toCorePage } from './core';
import {
  type DictionaryDetailInfo,
  type DictionaryDetailListResp,
  type DictionaryNameReq,
} from './model/dictionaryDetailModel';

/** Core 字典详情接口 */
enum CoreApi {
  CreateDictionaryDetail = '/system/dict/detail/create',
  DeleteDictionaryDetail = '/system/dict/detail/delete',
  GetDictionaryDetailById = '/system/dict/detail/read',
  GetDictionaryDetailList = '/system/dict/detail/index',
  UpdateDictionaryDetail = '/system/dict/detail/update',
}

/** Core 字典详情 */
interface CoreDictDetail {
  id?: number | string;
  dictCode?: string;
  label?: string;
  value?: string;
  sort?: number;
  status?: number;
  desc?: string;
  body?: string;
}

/** Core 字典详情列表响应 */
interface CoreDictDetailListResp {
  list?: CoreDictDetail[];
  total?: number | string;
}

/** 把 Core 字典详情转换为页面模型 */
function mapCoreDictionaryDetail(
  detail: CoreDictDetail,
): DictionaryDetailInfo {
  return {
    id: Number(detail.id),
    title: detail.label,
    trans: detail.label,
    key: detail.value,
    value: detail.value,
    sort: detail.sort,
    status: detail.status,
    dictionaryCode: detail.dictCode,
    desc: detail.desc,
    body: detail.body,
  };
}

/**
 * @description: Get dictionary detail list
 */
export async function getDictionaryDetailList(
  params: BaseListReq & { dictionaryCode: string },
): Promise<BaseDataResp<DictionaryDetailListResp>> {
  if (!params.dictionaryCode) {
    return {
      code: -1,
      msg: '字典编码不能为空',
      data: { data: [], total: 0 },
    };
  }
  const resp = await requestClient.post<BaseDataResp<CoreDictDetailListResp>>(
    CoreApi.GetDictionaryDetailList,
    {
      page: toCorePage(params.page, params.pageSize),
      dictCode: params.dictionaryCode,
    },
  );
  const data = resp.data ?? {};
  return {
    code: resp.code,
    msg: resp.msg,
    data: fromCoreList(data.list, data.total, mapCoreDictionaryDetail),
  };
}

/**
 *  @description: Create a new dictionary detail
 */
export async function createDictionaryDetail(
  params: DictionaryDetailInfo,
): Promise<BaseResp> {
  if (!params.dictionaryCode || !params.title) {
    return { code: -1, msg: '字典编码和展示名称不能为空' };
  }
  const resp = await requestClient.post<BaseDataResp<{ id?: number | string }>>(
    CoreApi.CreateDictionaryDetail,
    {
      dictCode: params.dictionaryCode,
      label: params.title,
      value: params.value ?? '',
      sort: params.sort ?? 1,
      status: params.status ?? 1,
      desc: params.desc,
      body: params.body,
    },
  );
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Update the dictionary detail
 */
export async function updateDictionaryDetail(
  params: DictionaryDetailInfo,
): Promise<BaseResp> {
  const id = Number(params.id);
  if (!id || !params.dictionaryCode) {
    return { code: -1, msg: '字典详情 ID 和字典编码不能为空' };
  }
  const currentResp = await requestClient.post<BaseDataResp<CoreDictDetail>>(
    CoreApi.GetDictionaryDetailById,
    { id, dictCode: params.dictionaryCode },
  );
  if (currentResp.code !== 0) {
    return { code: currentResp.code, msg: currentResp.msg };
  }
  const current = currentResp.data ?? {};
  const resp = await requestClient.post<BaseResp>(
    CoreApi.UpdateDictionaryDetail,
    {
      id,
      dictCode: params.dictionaryCode,
      label: params.title ?? current.label,
      value: params.value ?? current.value,
      status: params.status ?? current.status,
      sort: params.sort ?? current.sort,
      desc: params.desc !== undefined ? params.desc : current.desc,
      body: params.body !== undefined ? params.body : current.body,
    },
  );
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Delete dictionary details
 */
export async function deleteDictionaryDetail(
  params: BaseIDsReq,
): Promise<BaseResp> {
  for (const id of params.ids) {
    const resp = await requestClient.post<BaseResp>(
      CoreApi.DeleteDictionaryDetail,
      { id: Number(id) },
    );
    if (resp.code !== 0) {
      return resp;
    }
  }
  return { code: 0, msg: 'success' };
}

/**
 *  @description: Get dictionary detail By ID
 */
export async function getDictionaryDetailById(
  params: BaseIDReq & { dictionaryCode?: string },
): Promise<BaseDataResp<DictionaryDetailInfo>> {
  const id = Number(params.id);
  if (!id || !params.dictionaryCode) {
    return {
      code: -1,
      msg: '字典详情 ID 和字典编码不能为空',
      data: {} as DictionaryDetailInfo,
    };
  }
  const resp = await requestClient.post<BaseDataResp<CoreDictDetail>>(
    CoreApi.GetDictionaryDetailById,
    { id, dictCode: params.dictionaryCode },
  );
  return {
    code: resp.code,
    msg: resp.msg,
    data: resp.data
      ? mapCoreDictionaryDetail(resp.data)
      : ({} as DictionaryDetailInfo),
  };
}

/**
 *  @description: Get dictionary detail By Dictionary name
 */
export async function GetDictionaryDetailByDictionaryName(
  params: DictionaryNameReq,
): Promise<BaseDataResp<DictionaryDetailListResp>> {
  return getDictionaryDetailList({
    page: 1,
    pageSize: 1000,
    dictionaryCode: params.name,
  });
}
