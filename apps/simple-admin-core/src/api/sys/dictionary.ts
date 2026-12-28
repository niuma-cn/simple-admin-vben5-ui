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
  type DictionaryInfo,
  type DictionaryListResp,
} from './model/dictionaryModel';

/** Core 字典管理接口 */
enum CoreApi {
  CreateDictionary = '/system/dict/info/create',
  DeleteDictionary = '/system/dict/info/delete',
  GetDictionaryById = '/system/dict/info/read',
  GetDictionaryList = '/system/dict/info/index',
  UpdateDictionary = '/system/dict/info/update',
}

/** Core 字典信息 */
interface CoreDictInfo {
  id?: number | string;
  name?: string;
  group?: string;
  code?: string;
  desc?: string;
  body?: string;
  structType?: number;
}

/** Core 字典列表响应 */
interface CoreDictListResp {
  list?: CoreDictInfo[];
  total?: number | string;
}

/** 把 Core 字典信息转换为页面模型 */
function mapCoreDictionary(dict: CoreDictInfo): DictionaryInfo {
  return {
    id: Number(dict.id),
    title: dict.name,
    trans: dict.name,
    name: dict.code,
    group: dict.group,
    desc: dict.desc,
    body: dict.body,
    structType: dict.structType,
  };
}

/**
 * @description: Get dictionary list
 */
export async function getDictionaryList(
  params: BaseListReq & { group?: string; title?: string },
): Promise<BaseDataResp<DictionaryListResp>> {
  const req: Record<string, any> = {
    page: toCorePage(params.page, params.pageSize),
  };
  if (params.title) {
    req.name = params.title;
  }
  if (params.group) {
    req.group = params.group;
  }

  const resp = await requestClient.post<BaseDataResp<CoreDictListResp>>(
    CoreApi.GetDictionaryList,
    req,
  );
  const data = resp.data ?? {};
  return {
    code: resp.code,
    msg: resp.msg,
    data: fromCoreList(data.list, data.total, mapCoreDictionary),
  };
}

/**
 *  @description: Create a new dictionary
 */
export async function createDictionary(
  params: DictionaryInfo,
): Promise<BaseResp> {
  if (!params.title || !params.name) {
    return { code: -1, msg: '字典名称和编码不能为空' };
  }
  const resp = await requestClient.post<BaseDataResp<{ id?: number | string }>>(
    CoreApi.CreateDictionary,
    {
      name: params.title,
      code: params.name,
      group: params.group || 'default',
      desc: params.desc,
      structType: params.structType ?? 1,
    },
  );
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Update the dictionary
 */
export async function updateDictionary(
  params: DictionaryInfo,
): Promise<BaseResp> {
  const id = Number(params.id);
  if (!id) {
    return { code: -1, msg: '字典 ID 不能为空' };
  }
  const currentResp = await requestClient.post<BaseDataResp<CoreDictInfo>>(
    CoreApi.GetDictionaryById,
    { id },
  );
  if (currentResp.code !== 0) {
    return { code: currentResp.code, msg: currentResp.msg };
  }
  const current = currentResp.data ?? {};
  const resp = await requestClient.post<BaseResp>(CoreApi.UpdateDictionary, {
    id,
    name: params.title ?? current.name,
    group: params.group ?? current.group,
    desc: params.desc !== undefined ? params.desc : current.desc,
    body: params.body !== undefined ? params.body : current.body,
    structType: params.structType ?? current.structType,
  });
  return { code: resp.code, msg: resp.msg };
}

/**
 *  @description: Delete dictionarys
 */
export async function deleteDictionary(
  params: BaseIDsReq,
): Promise<BaseResp> {
  for (const id of params.ids) {
    const resp = await requestClient.post<BaseResp>(CoreApi.DeleteDictionary, {
      id: Number(id),
    });
    if (resp.code !== 0) {
      return resp;
    }
  }
  return { code: 0, msg: 'success' };
}

/**
 *  @description: Get dictionary By ID
 */
export async function getDictionaryById(
  params: BaseIDReq,
): Promise<BaseDataResp<DictionaryInfo>> {
  const id = Number(params.id);
  if (!id) {
    return {
      code: -1,
      msg: '字典 ID 不能为空',
      data: {} as DictionaryInfo,
    };
  }
  const resp = await requestClient.post<BaseDataResp<CoreDictInfo>>(
    CoreApi.GetDictionaryById,
    { id },
  );
  return {
    code: resp.code,
    msg: resp.msg,
    data: resp.data
      ? mapCoreDictionary(resp.data)
      : ({} as DictionaryInfo),
  };
}
