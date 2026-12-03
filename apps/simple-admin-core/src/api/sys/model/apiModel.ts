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
}

/**
 *  @description: Api list response
 */

export type ApiListResp = BaseListResp<ApiInfo>;
