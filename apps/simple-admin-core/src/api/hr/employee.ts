import { requestClient } from '#/api/request';

/** HR 员工资源（AIP-122，资源名形如 employees/123）。 */
export interface HrEmployee {
  name: string;
  employeeNo: string;
  employeeName: string;
  mobileMasked: string;
  email: string;
  deptId: number;
  deptName: string;
  positionId: number;
  positionName: string;
  employmentStatus: number;
  idCard: string;
  gender: number;
  birthday: string;
  age: number;
  employmentType: number;
  regularDate: string;
  hireDate: string;
  leaveDate: string;
  officeAddress: string;
  positionType: number;
  userAccount: string;
  wecomAccount: string;
  createTime: string;
  updateTime: string;
}

/** AIP-158/160/132 列表参数。 */
export interface HrEmployeeListReq {
  page_size?: number;
  page_token?: string;
  filter?: string;
  order_by?: string;
}

export interface HrEmployeeListResp {
  employees: HrEmployee[];
  nextPageToken: string;
  totalSize: number;
}

interface HrBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 员工花名册（AIP-158/160/132）。 */
export const getEmployeeList = (params: HrEmployeeListReq) => {
  return requestClient.get<HrBaseResp<HrEmployeeListResp>>(
    '/hr-api/v1/employees',
    { params },
  );
};

/** 从资源名里取末段 id（employees/123 → 123）。 */
export const employeeId = (name?: string) =>
  (name ?? '').split('/').pop() ?? '';
