import { requestClient } from '#/api/request';

/** 薪酬应用管理列表项（与 service/compliance/api 契约一致）。 */
export interface PayrollApp {
  appId: string;
  authGranularity: string;
  callbackUrl: string;
  contactName: string;
  createdAt: string;
  deptName: string;
  enabled: boolean;
  /** 雪花 ID：json-bigint 以字符串返回大数，避免 JS 精度丢失。 */
  id: number | string;
  name: string;
}

export interface PayrollAppListReq {
  authGranularity?: string;
  deptName?: string;
  enabled?: boolean;
  name?: string;
  page?: number;
  pageSize?: number;
  sortOrder?: 'asc' | 'desc';
}

export interface PayrollAppListResp {
  data: PayrollApp[];
  total: number;
}

export interface PayrollAppCreateReq {
  authGranularity: string;
  callbackUrl: string;
  contactName: string;
  deptName: string;
  enabled?: boolean;
  name: string;
}

export interface PayrollAppCreateResp {
  app: PayrollApp;
  /** 应用密钥明文，仅在新建时返回一次。 */
  secret: string;
}

export interface PayrollAppUpdateReq extends PayrollAppCreateReq {
  id: string;
}

export interface PayrollAppStatusReq {
  enabled: boolean;
  id: string;
}

export interface PayrollAppResetSecretResp {
  /** 应用密钥明文，仅在重置时返回一次。 */
  secret: string;
}

interface ComplianceBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 应用管理：分页 + 应用名称/APPID、归属部门、认证粒度、状态筛选。 */
export const getPayrollAppList = (params: PayrollAppListReq) => {
  return requestClient.post<ComplianceBaseResp<PayrollAppListResp>>(
    '/compliance-api/payroll/app/list',
    params,
  );
};

/** 新建应用：APPID 与密钥由服务端生成。 */
export const createPayrollApp = (params: PayrollAppCreateReq) => {
  return requestClient.post<ComplianceBaseResp<PayrollAppCreateResp>>(
    '/compliance-api/payroll/app/create',
    params,
  );
};

/** 编辑应用：APPID 与密钥不在编辑范围内。 */
export const updatePayrollApp = (params: PayrollAppUpdateReq) => {
  return requestClient.post<ComplianceBaseResp<PayrollApp>>(
    '/compliance-api/payroll/app/update',
    params,
  );
};

/** 切换应用启停状态。 */
export const setPayrollAppEnabled = (params: PayrollAppStatusReq) => {
  return requestClient.post<ComplianceBaseResp<PayrollApp>>(
    '/compliance-api/payroll/app/status',
    params,
  );
};

/** 重置应用密钥，新密钥明文只返回一次。 */
export const resetPayrollAppSecret = (id: string) => {
  return requestClient.post<ComplianceBaseResp<PayrollAppResetSecretResp>>(
    '/compliance-api/payroll/app/reset-secret',
    { id },
  );
};
