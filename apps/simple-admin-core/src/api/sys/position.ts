import type { PositionInfo as GenPositionInfo } from '#/api/generated/coreComponents';

import {
  type BaseDataResp,
  type BaseIDReq,
  type BaseIDsReq,
  type BaseListReq,
  type BaseListResp,
  type BaseResp,
} from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
// 本地：契约里 version 可选、视图按必填消费（更新时原样回传），交叉收窄回必填。
export type PositionInfo = GenPositionInfo & {
  version: number;
};

export type PositionListResp = BaseListResp<PositionInfo>;

enum Api {
  CreatePosition = '/sys-api/position/create',
  DeletePosition = '/sys-api/position/delete',
  GetPositionById = '/sys-api/position',
  GetPositionList = '/sys-api/position/list',
  UpdatePosition = '/sys-api/position/update',
}

/**
 * @description: Get position list
 */

export const getPositionList = (params: BaseListReq) => {
  return requestClient.post<BaseDataResp<PositionListResp>>(
    Api.GetPositionList,
    params,
  );
};

/**
 *  @description: Create a new position
 */
export const createPosition = (params: PositionInfo) => {
  return requestClient.post<BaseResp>(Api.CreatePosition, params);
};

/**
 *  @description: Update the position
 */
export const updatePosition = (params: PositionInfo) => {
  return requestClient.post<BaseResp>(Api.UpdatePosition, params);
};

/**
 *  @description: Delete positions
 */
export const deletePosition = (params: BaseIDsReq) => {
  return requestClient.post<BaseResp>(Api.DeletePosition, params);
};

/**
 *  @description: Get position By ID
 */
export const getPositionById = (params: BaseIDReq) => {
  return requestClient.post<BaseDataResp<PositionInfo>>(
    Api.GetPositionById,
    params,
  );
};
