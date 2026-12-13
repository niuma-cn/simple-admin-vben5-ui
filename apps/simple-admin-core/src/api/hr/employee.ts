import { requestClient } from '#/api/request';

/** HR 员工资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface HrEmployee {
  id: string;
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

/** 花名册列表参数（页码 + 扁平筛选）。 */
export interface HrEmployeeListReq {
  page?: number;
  pageSize?: number;
  keyword?: string;
  deptId?: number;
  employmentStatus?: number;
  name?: string;
  phone?: string;
  idCard?: string;
  userAccount?: string;
  wecomAccount?: string;
  departmentName?: string;
  positionName?: string;
  employmentType?: number;
  officeAddresses?: string[];
  positionTypes?: number[];
  dateType?: 'entry' | 'leave' | 'regular';
  dateStart?: string;
  dateEnd?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface HrEmployeeListResp {
  data: HrEmployee[];
  total: number;
}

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
