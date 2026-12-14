import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: StorageProvider info response
 */
export interface StorageProviderInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  state?: boolean;
  name?: string;
  bucket?: string;
  endpoint?: string;
  secretId?: string;
  secretKey?: string;
  folder?: string;
  region?: string;
  isDefault?: boolean;
  useCdn?: boolean;
  cdnUrl?: string;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409；缺省按 0（不校验）处理。 */
  version?: number;
}

/**
 *  @description: StorageProvider list response
 */

export type StorageProviderListResp = BaseListResp<StorageProviderInfo>;
