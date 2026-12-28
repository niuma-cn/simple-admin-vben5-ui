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
  /** 列表展示名称，Core 映射自 name */
  trans?: string;
  code?: string;
  defaultRouter?: string;
  remark?: string;
  sort?: number;
}

/**
 *  @description: Role list response
 */

export type RoleListResp = BaseListResp<RoleInfo>;
