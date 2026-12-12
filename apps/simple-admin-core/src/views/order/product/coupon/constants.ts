/** 优惠券状态：1 已上架，2 已下架，3 已作废。 */
export const couponStatusOptions = [
  { label: '已上架', value: 1 },
  { label: '已下架', value: 2 },
  { label: '已作废', value: 3 },
];

export const couponStatusMap: Record<number, { color: string; label: string }> =
  {
    1: { color: 'success', label: '已上架' },
    2: { color: 'warning', label: '已下架' },
    3: { color: 'default', label: '已作废' },
  };

/** 有效性：1 有效，2 已过期。 */
export const couponValidityOptions = [
  { label: '有效', value: 1 },
  { label: '已过期', value: 2 },
];

export const couponValidityMap: Record<
  number,
  { color: string; label: string }
> = {
  1: { color: 'success', label: '有效' },
  2: { color: 'default', label: '已过期' },
};

/** 下单路径，与参考系统下拉一致。 */
export const orderPathOptions = ['侧边栏', '直播间', 'APP', '圈子'].map(
  (label) => ({ label, value: label }),
);

/** 可用事业部选项（演示环境覆盖的 9 个事业部）。 */
export const couponDeptOptions = [
  '总经办',
  '技术管理中心',
  '财务部',
  '市场部',
  '销售一部',
  '销售二部',
  '事业七部(新)',
  '事业八部',
  '客户服务部',
].map((label) => ({ label, value: label }));

/** 金额展示：¥9.99。 */
export function formatCouponAmount(amount: string) {
  return amount ? `¥${amount}` : '-';
}
