import { requestClient } from '#/api/request';

/** 薪酬应用资源（AIP-122，资源名形如 payrollApps/123）。 */
export interface PayrollApp {
  appId: string;
  appName: string;
  authGranularity: string;
  callbackUrl: string;
  contactName: string;
  createTime: string;
  deptName: string;
  enabled: boolean;
  id: number;
  name: string;
  updateTime: string;
}

/** AIP-158/160/132 列表参数。 */
export interface PayrollAppListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
}

export interface PayrollAppListResp {
  nextPageToken: string;
  payrollApps: PayrollApp[];
  totalSize: number;
}

export interface PayrollAppCreateReq {
  appName: string;
  authGranularity: string;
  callbackUrl: string;
  contactName: string;
  deptName: string;
  enabled?: boolean;
}

export interface PayrollAppCreateResp {
  appSecret: string;
  payrollApp: PayrollApp;
}

export interface PayrollAppUpdateReq {
  appName?: string;
  authGranularity?: string;
  callbackUrl?: string;
  contactName?: string;
  deptName?: string;
  enabled?: boolean;
}

export interface PayrollAppResetSecretResp {
  appSecret: string;
}

interface ComplianceBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const PAYROLL_APPS_URL = '/compliance-api/v1/payrollApps';

/** 应用列表（AIP-158/160/132）。 */
export const getPayrollAppList = (params: PayrollAppListReq) => {
  return requestClient.get<ComplianceBaseResp<PayrollAppListResp>>(
    PAYROLL_APPS_URL,
    { params },
  );
};

/** 新建应用（AIP-133）：APPID 与密钥由服务端生成。 */
export const createPayrollApp = (data: PayrollAppCreateReq) => {
  return requestClient.post<ComplianceBaseResp<PayrollAppCreateResp>>(
    PAYROLL_APPS_URL,
    data,
  );
};

/** 局部更新（AIP-134）。 */
export const updatePayrollApp = (
  id: string,
  data: PayrollAppUpdateReq,
  updateMask?: string,
) => {
  return requestClient.request<ComplianceBaseResp<PayrollApp>>(
    `${PAYROLL_APPS_URL}/${id}`,
    {
      data,
      method: 'PATCH',
      params: updateMask ? { update_mask: updateMask } : undefined,
    },
  );
};

/** 切换应用启停状态（方案 C 子路径）。 */
export const setPayrollAppEnabled = (id: string, enabled: boolean) => {
  return requestClient.post<ComplianceBaseResp<PayrollApp>>(
    `${PAYROLL_APPS_URL}/${id}/status`,
    { enabled },
  );
};

/** 重置应用密钥（方案 C 子路径），新密钥明文只返回一次。 */
export const resetPayrollAppSecret = (id: string) => {
  return requestClient.post<ComplianceBaseResp<PayrollAppResetSecretResp>>(
    `${PAYROLL_APPS_URL}/${id}/resetSecret`,
    {},
  );
};

/** 从资源名里取末段 id（payrollApps/123 → 123）。 */
export const payrollAppId = (name?: string) =>
  (name ?? '').split('/').pop() ?? '';
