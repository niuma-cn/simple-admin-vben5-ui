/** AIP 列表参数拼装工具：filter 走 AIP-160，order_by 走 AIP-132。 */

/** CEL 字符串字面量用 JSON 转义。 */
export function quote(value: string) {
  return JSON.stringify(value);
}

/** 日期或日期时间 → 带本地时区偏移的 RFC3339，与 DSN 的 loc=Local 对齐。 */
export function toRfc3339(value: string, endOfDay = false) {
  const moment = value.includes(' ')
    ? value.replace(' ', 'T')
    : `${value}T${endOfDay ? '23:59:59' : '00:00:00'}`;
  const offset = -new Date(moment).getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const hours = String(Math.trunc(Math.abs(offset) / 60)).padStart(2, '0');
  const minutes = String(Math.abs(offset) % 60).padStart(2, '0');

  return `${moment}${sign}${hours}:${minutes}`;
}

/** `(field = v1 OR field = v2)`，空集合返回空串（不参与 filter）。 */
export function orEquals(field: string, values: (number | string)[]) {
  if (values.length === 0) {
    return '';
  }
  const group = values
    .map((value) =>
      typeof value === 'number'
        ? `${field} = ${value}`
        : `${field} = ${quote(value)}`,
    )
    .join(' OR ');

  return values.length === 1 ? group : `(${group})`;
}

/** 把若干 filter 片段按 AND 连接，忽略空片段。 */
export function andFilter(parts: string[]) {
  return parts.filter(Boolean).join(' AND ');
}
