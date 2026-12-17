import type {
  EmployeeInfo,
  ListEmployeesReqParams,
  ListEmployeesResp,
} from '#/api/generated/hrComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/hr/api/hr.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** HR 员工资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export type HrEmployee = EmployeeInfo;

/** 花名册列表参数（页码 + 扁平筛选）。 */
export type HrEmployeeListReq = ListEmployeesReqParams;

export type HrEmployeeListResp = ListEmployeesResp;

// 本地：泛型响应包装，生成文件无对应类型。
interface HrBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 员工花名册。 */
export const getEmployeeList = (params: HrEmployeeListReq) => {
  return requestClient.get<HrBaseResp<HrEmployeeListResp>>(
    '/hr-api/v1/employees',
    { params },
  );
};

/** 统一把资源 id 转成字符串。 */
export const employeeId = (id?: number | string) => String(id ?? '');
