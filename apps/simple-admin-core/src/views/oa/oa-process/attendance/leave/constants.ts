/** 审批状态：0 草稿 / 1 审批中 / 2 已通过 / 3 已驳回 / 4 已撤销。 */
export const leaveStatusMap: Record<number, { color: string; label: string }> =
  {
    0: { color: 'default', label: '草稿' },
    1: { color: 'blue', label: '审批中' },
    2: { color: 'green', label: '已通过' },
    3: { color: 'red', label: '已驳回' },
    4: { color: 'orange', label: '已撤销' },
  };

/** 请假合计：分钟换算为小时，空值显示 -。 */
export function formatLeaveHours(minutes?: number) {
  if (!minutes) {
    return '-';
  }

  return `${Math.round((minutes / 60) * 10) / 10}小时`;
}
