import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: MemberRank info response
 */
export interface MemberRankInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  name?: string;
  description?: string;
  remark?: string;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: MemberRank list response
 */

export type MemberRankListResp = BaseListResp<MemberRankInfo>;
