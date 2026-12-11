/** 合作状态：1 合作中，2 已取消，3 待合作。 */
export const mcnStatusOptions = [
  { label: '合作中', value: 1 },
  { label: '已取消', value: 2 },
  { label: '待合作', value: 3 },
];

export const mcnStatusMap: Record<
  number,
  { color: string; label: string }
> = {
  1: { color: 'success', label: '合作中' },
  2: { color: 'default', label: '已取消' },
  3: { color: 'warning', label: '待合作' },
};

/** MCN 类型标签颜色。 */
export const mcnTypeColor: Record<string, string> = {
  自营: 'blue',
  合作: 'green',
};

export const mcnTypeOptions = [
  { label: '自营', value: '自营' },
  { label: '合作', value: '合作' },
];

/** 所属事业部选项。 */
export const businessUnitOptions = [
  '总经办',
  '技术管理中心',
  '财务部',
  '市场部',
  '销售一部',
  '销售二部',
  '事业七部(新)',
  '客户服务部',
].map((label) => ({ label, value: label }));

/** 分转元展示：¥0.00。 */
export function formatYuan(cents?: number) {
  return `¥${((cents ?? 0) / 100).toFixed(2)}`;
}

/** 统计卡展示：0 或 1,234.56（不补零）。 */
export function formatYuanPlain(cents?: number) {
  const value = (cents ?? 0) / 100;
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

/** 元转分（四舍五入）。 */
export function yuanToCents(value: number | string | undefined) {
  const num = Number(value ?? 0);
  return Math.round((Number.isFinite(num) ? num : 0) * 100);
}
