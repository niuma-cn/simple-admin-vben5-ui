import type { BaseListResp } from '../../model/baseModel';

/**
 *  @description: Dictionary info response
 */
export interface DictionaryInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  title?: string;
  /** 列表展示名称，Core 映射自 name */
  trans?: string;
  name?: string;
  group?: string;
  body?: string;
  structType?: number;
  status?: number;
  desc?: string;
  isPublic?: boolean;
}

/**
 *  @description: Dictionary list response
 */

export type DictionaryListResp = BaseListResp<DictionaryInfo>;
