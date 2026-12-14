import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: Department info response
 */
export interface DepartmentInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  trans?: string;
  status?: number;
  sort?: number;
  name?: string;
  ancestors?: string;
  leader?: string;
  phone?: string;
  email?: string;
  remark?: string;
  parentId?: number;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: Department list response
 */

export type DepartmentListResp = BaseListResp<DepartmentInfo>;
