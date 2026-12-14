import type {
  BaseIDReq as GenBaseIDReq,
  BaseIDsReq as GenBaseIDsReq,
  BaseListReq as GenBaseListReq,
  BaseUUIDReq as GenBaseUUIDReq,
  BaseUUIDsReq as GenBaseUUIDsReq,
} from '#/api/generated/coreComponents';

// 类型真源是 service/core/api/core.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 别名保留既有导出名，视图层无需改动。
export type BaseListReq = GenBaseListReq;

// 本地：泛型分页包装，契约只生成具体 *ListResp，泛型无法由 .api 生成。
export interface BaseListResp<T> {
  data: T[];
  total: number;
}

// 本地：泛型响应壳（code/msg/data），契约不生成统一响应包装。
export interface BaseDataResp<T> {
  code: number;
  msg: string;
  data: T;
}

// 本地：统一响应壳（code/msg），契约不生成统一响应包装。
export interface BaseResp {
  code?: number;
  msg: string;
}

export type BaseIDReq = GenBaseIDReq;

export type BaseIDsReq = GenBaseIDsReq;

export type BaseUUIDReq = GenBaseUUIDReq;

export type BaseUUIDsReq = GenBaseUUIDsReq;
