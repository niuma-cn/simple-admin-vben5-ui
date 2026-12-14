import type { BaseListResp } from '../../model/baseModel';

/**
 *  @description: Dictionary info response
 */
export interface DictionaryInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  title?: string;
  name?: string;
  status?: number;
  desc?: string;
  isPublic?: boolean;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: Dictionary list response
 */

export type DictionaryListResp = BaseListResp<DictionaryInfo>;
