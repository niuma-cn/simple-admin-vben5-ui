/** 证书状态：1 正常，2 已失效。 */
export const certificateStatusOptions = [
  { label: '正常', value: 1 },
  { label: '已失效', value: 2 },
];

export const certificateStatusMap: Record<
  number,
  { color: string; label: string }
> = {
  1: { color: 'success', label: '正常' },
  2: { color: 'default', label: '已失效' },
};

/** 部门选项（演示环境覆盖的部门）。 */
export const certificateDeptOptions = [
  '人力资源部',
  '总经办',
  '技术管理中心',
  '财务部',
  '市场部',
  '销售一部',
  '销售二部',
  '客户服务部',
].map((label) => ({ label, value: label }));

/** 证书类型选项。 */
export const certificateTypeOptions = [
  '证券从业证书',
  '证券执业证书',
  '基金从业证书',
  '期货从业证书',
  '其他',
].map((label) => ({ label, value: label }));
