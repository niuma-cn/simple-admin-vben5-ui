import { type BaseListResp } from '../../model/baseModel';

/**
 *  @description: System info response（多系统方案 §4.7，契约见前端契约说明 §3）
 */
export interface SystemInfo {
  id?: number;
  createdAt?: number;
  updatedAt?: number;
  status?: number;
  // 业务名（后端资源消息字段 system_name → 前端契约 name，同 role 约定）
  name?: string;
  code?: string;
  description?: string;
  sort?: number;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version?: number;
}

/**
 *  @description: System list response
 */
export type SystemListResp = BaseListResp<SystemInfo>;
