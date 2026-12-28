import type { BaseListResp } from '../model/baseModel';

/** Core 平台分页参数 */
export interface CorePageInfo {
  page: number;
  size: number;
}

/** 把 Simple Admin 的分页参数转换为 Core 的分页结构 */
export function toCorePage(page: number, pageSize: number): CorePageInfo {
  return { page, size: pageSize };
}

/** 把 Core 列表响应转换为 Simple Admin 列表响应 */
export function fromCoreList<TCore, TUi>(
  list: TCore[] | null | undefined,
  total: number | string | null | undefined,
  map: (item: TCore) => TUi,
): BaseListResp<TUi> {
  return {
    data: (list ?? []).map(map),
    total: Number(total ?? 0),
  };
}

/** Core 的时间戳可能是秒，页面组件统一使用毫秒 */
export function fromCoreTime(
  value: number | string | null | undefined,
): number | undefined {
  const time = Number(value ?? 0);
  if (!time) {
    return undefined;
  }
  return time < 1_000_000_000_000 ? time * 1000 : time;
}

/** 把页面中的 ID 转为 Core HTTP 接口要求的字符串 */
export function toCoreId(
  value: number | string | null | undefined,
): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  return String(value);
}

/** 把 Core 返回的字符串 ID 转为页面组件使用的数字 ID */
export function fromCoreId(
  value: number | string | null | undefined,
): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const id = Number(value);
  return Number.isNaN(id) ? undefined : id;
}
