import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: DictionaryDetail info response
 */
export interface DictionaryDetailInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  status?: number;
  title?: string;
  /** Simple Admin 字典下拉使用的展示名称 */
  trans?: string;
  key?: string;
  value?: string;
  /** Core 字典详情的字典编码 */
  dictionaryCode?: string;
  desc?: string;
  body?: string;
  sort?: number;
}

/**
 *  @description: DictionaryDetail list response
 */

export type DictionaryDetailListResp = BaseListResp<DictionaryDetailInfo>;

/**
 *  @description: Dictionary name request
 */
export interface DictionaryNameReq {
  name: string;
}
