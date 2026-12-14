import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: CloudFileTag info response
 */
export interface CloudFileTagInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  status?: number;
  name?: string;
  remark?: string;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409；更新时必须回传，服务端不匹配返回 409。 */
  version: number;
}

/**
 *  @description: CloudFileTag list response
 */

export type CloudFileTagListResp = BaseListResp<CloudFileTagInfo>;
