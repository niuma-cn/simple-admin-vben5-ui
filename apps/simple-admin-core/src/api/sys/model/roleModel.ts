import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: Role info response
 */
export interface RoleInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  status?: number;
  name?: string;
  code?: string;
  defaultRouter?: string;
  remark?: string;
  sort?: number;
  /** 角色归属系统（平台跨系统管理用） */
  systemId?: number;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: Role list response
 */

export type RoleListResp = BaseListResp<RoleInfo>;
