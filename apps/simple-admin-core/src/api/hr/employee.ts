import { requestClient } from '#/api/request';

/** HR 员工花名册列表项（与 service/hr/api 契约一致）。 */
export interface HrEmployee {
  age: number;
  birthday: string;
  deptId: number;
  deptName: string;
  email: string;
  employeeNo: string;
  employmentStatus: number;
  employmentType: number;
  gender: number;
  hireDate: string;
  id: number;
  idCard: string;
  leaveDate: string;
  mobile: string;
  name: string;
  officeAddress: string;
  positionId: number;
  positionName: string;
  positionType: number;
  regularDate: string;
  userAccount: string;
  wecomAccount: string;
}

/** 员工花名册查询条件（顺序与参考系统花名册页一致）。 */
export interface HrEmployeeListReq {
  dateEnd?: string;
  dateStart?: string;
  dateType?: '' | 'entry' | 'leave' | 'regular';
  departmentName?: string;
  employmentStatus?: number;
  employmentType?: number;
  idCard?: string;
  keyword?: string;
  name?: string;
  officeAddresses?: string[];
  page?: number;
  pageSize?: number;
  phone?: string;
  positionName?: string;
  positionTypes?: number[];
  userAccount?: string;
  wecomAccount?: string;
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

/** 员工花名册：参考页面筛选（姓名/手机号/状态/部门/岗位/办公地址/岗位类型/身份证号/员工账号/企微账号/时间区间）。 */
export const getEmployeeList = (params: HrEmployeeListReq) => {
  return requestClient.post<HrBaseResp<HrEmployeeListResp>>(
    '/hr-api/employee/list',
    params,
  );
};
