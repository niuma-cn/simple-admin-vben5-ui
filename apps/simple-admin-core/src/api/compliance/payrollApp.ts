import type {
  CreatePayrollAppReq as PayrollAppCreateReqGen,
  CreatePayrollAppResp as PayrollAppCreateRespGen,
  PayrollAppInfo,
  ListPayrollAppsReqParams,
  ListPayrollAppsResp as PayrollAppListRespGen,
  ResetPayrollAppSecretResp as PayrollAppResetSecretRespGen,
  UpdatePayrollAppReq as PayrollAppUpdateReqGen,
} from '#/api/generated/complianceComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/compliance/api/compliance.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** 薪酬应用资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export type PayrollApp = PayrollAppInfo;

/** 应用列表参数（页码 + 扁平筛选）。 */
// 契约 sortOrder 限定 oneof=asc desc，生成类型退化成 string，这里收窄回字面量。
export type PayrollAppListReq = ListPayrollAppsReqParams & {
  sortOrder?: 'asc' | 'desc';
};

export type ListPayrollAppsResp = PayrollAppListRespGen;

export type CreatePayrollAppReq = PayrollAppCreateReqGen;

export type CreatePayrollAppResp = PayrollAppCreateRespGen;

/** 整表单更新载荷：全部可编辑字段 + 打开表单时读到的 version。 */
export type UpdatePayrollAppReq = PayrollAppUpdateReqGen;

export type ResetPayrollAppSecretResp = PayrollAppResetSecretRespGen;

// 本地：泛型响应包装，生成文件无对应类型。
interface ComplianceBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const PAYROLL_APPS_URL = '/compliance-api/v1/payroll-apps';

/** 应用列表。 */
export const getPayrollAppList = (params: PayrollAppListReq) => {
  return requestClient.get<ComplianceBaseResp<ListPayrollAppsResp>>(
    PAYROLL_APPS_URL,
    { params },
  );
};

/** 新建应用：APPID 与密钥由服务端生成。 */
export const createPayrollApp = (data: CreatePayrollAppReq) => {
  return requestClient.post<ComplianceBaseResp<CreatePayrollAppResp>>(
    PAYROLL_APPS_URL,
    data,
  );
};

/** 整表单更新 + 乐观锁：version 不匹配返回 409。 */
export const updatePayrollApp = (
  id: string,
  data: UpdatePayrollAppReq,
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
  return requestClient.post<ComplianceBaseResp<ResetPayrollAppSecretResp>>(
    `${PAYROLL_APPS_URL}/${id}/resetSecret`,
    {},
  );
};

/** 统一把资源 id 转成字符串。 */
export const payrollAppId = (id?: number | string) => String(id ?? '');
