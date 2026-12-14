import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: Api info response
 */
export interface ApiInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  trans?: string;
  path: string;
  description?: string;
  group: string;
  method: string;
  isRequired: boolean;
  serviceName: string;
  /** 接口归属系统（平台跨系统管理用） */
  systemId?: number;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: Api list response
 */

export type ApiListResp = BaseListResp<ApiInfo>;
