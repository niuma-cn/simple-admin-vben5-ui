import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: Position info response
 */
export interface PositionInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  status?: number;
  sort?: number;
  name?: string;
  code?: string;
  remark?: string;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: Position list response
 */

export type PositionListResp = BaseListResp<PositionInfo>;
