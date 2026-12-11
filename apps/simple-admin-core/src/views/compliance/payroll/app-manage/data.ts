/** 认证粒度选项，与参考系统「应用管理」保持一致。 */
export const authGranularityOptions = ['按部门', '按角色', '按用户'].map(
  (label) => ({ label, value: label }),
);

/** 归属部门选项（演示数据覆盖的部门）。 */
export const departmentOptions = [
  '事业七部(新)',
  '技术管理中心',
  '财务部',
  '市场部',
].map((label) => ({ label, value: label }));

export const statusOptions = [
  { label: '启用', value: true },
  { label: '停用', value: false },
];

/** APPID 超过 19 位时截断展示，完整值仍用于复制。 */
export function formatAppId(appId: string) {
  return appId.length > 19 ? `${appId.slice(0, 19)}...` : appId;
}
