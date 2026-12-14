import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: Tag info response
 */
export interface TagInfo {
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
 *  @description: Tag list response
 */

export type TagListResp = BaseListResp<TagInfo>;
