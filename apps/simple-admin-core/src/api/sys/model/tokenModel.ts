import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: Token info response
 */
export interface TokenInfo {
  id?: string;
  createdAt?: number;
  updatedAt?: number;
  status?: number;
  uuid?: string;
  token?: string;
  source?: string;
  expiredAt?: number;
  username?: string;
  // 签发时的语境系统 id（多系统方案 P7；列表按语境系统过滤）
  systemId?: number;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: Token list response
 */

export type TokenListResp = BaseListResp<TokenInfo>;
