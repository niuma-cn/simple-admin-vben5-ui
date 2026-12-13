import { requestClient } from '#/api/request';

/** 薪酬应用资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface PayrollApp {
  appId: string;
  appName: string;
  authGranularity: string;
  callbackUrl: string;
  contactName: string;
  createTime: string;
  deptName: string;
  enabled: boolean;
  id: string;
  updateTime: string;
}

/** 应用列表参数（页码 + 扁平筛选）。 */
export interface PayrollAppListReq {
  page?: number;
  pageSize?: number;
  appId?: string;
  appName?: string;
  deptName?: string;
  authGranularity?: string;
  enabled?: boolean;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PayrollAppListResp {
  data: PayrollApp[];
  total: number;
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

/** 应用列表。 */
export const getPayrollAppList = (params: PayrollAppListReq) => {
  return requestClient.get<ComplianceBaseResp<PayrollAppListResp>>(
    PAYROLL_APPS_URL,
    { params },
  );
};

/** 新建应用：APPID 与密钥由服务端生成。 */
export const createPayrollApp = (data: PayrollAppCreateReq) => {
  return requestClient.post<ComplianceBaseResp<PayrollAppCreateResp>>(
    PAYROLL_APPS_URL,
    data,
  );
};

/** 局部更新：只提交需要变更的字段。 */
export const updatePayrollApp = (
  id: string,
  data: PayrollAppUpdateReq,
) => {
  return requestClient.request<ComplianceBaseResp<PayrollApp>>(
    `${PAYROLL_APPS_URL}/${id}`,
    { data, method: 'PATCH' },
  );
};

/** 切换应用启停状态（子路径）。 */
export const setPayrollAppEnabled = (id: string, enabled: boolean) => {
  return requestClient.post<ComplianceBaseResp<PayrollApp>>(
    `${PAYROLL_APPS_URL}/${id}/status`,
    { enabled },
  );
};

/** 重置应用密钥（子路径），新密钥明文只返回一次。 */
export const resetPayrollAppSecret = (id: string) => {
  return requestClient.post<ComplianceBaseResp<PayrollAppResetSecretResp>>(
    `${PAYROLL_APPS_URL}/${id}/resetSecret`,
    {},
  );
};

/** 统一把资源 id 转成字符串。 */
export const payrollAppId = (id?: number | string) => String(id ?? '');
