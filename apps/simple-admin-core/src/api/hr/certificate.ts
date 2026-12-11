import { requestClient } from '#/api/request';

/** 证书列表项（与 service/hr/api 契约一致）。 */
export interface Certificate {
  acquiredDate: string;
  certificateNo: string;
  certificateType: string;
  code: number;
  deptName: string;
  employeeNo: string;
  id: number | string;
  name: string;
  passedSubjects: string;
  positionName: string;
  status: number;
  transferDate: string;
  updateTime: string;
  updaterName: string;
  userAccount: string;
}

export interface CertificateListReq {
  certificateNo?: string;
  deptName?: string;
  name?: string;
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  status?: number;
  userAccount?: string;
}

export interface CertificateListResp {
  data: Certificate[];
  total: number;
}

export interface CertificateSaveReq {
  acquiredDate?: string;
  certificateNo: string;
  certificateType?: string;
  code?: number;
  deptName?: string;
  employeeNo?: string;
  name: string;
  passedSubjects?: string;
  positionName?: string;
  status?: number;
  transferDate?: string;
  userAccount?: string;
}

export interface CertificateUpdateReq extends CertificateSaveReq {
  id: string;
}

interface HrBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 证书列表：姓名/员工账号/部门/证书编号/状态筛选。 */
export const getCertificateList = (params: CertificateListReq) => {
  return requestClient.post<HrBaseResp<CertificateListResp>>(
    '/hr-api/certificate/list',
    params,
  );
};

/** 新建证书。 */
export const createCertificate = (params: CertificateSaveReq) => {
  return requestClient.post<HrBaseResp<Certificate>>(
    '/hr-api/certificate/create',
    params,
  );
};

/** 编辑证书。 */
export const updateCertificate = (params: CertificateUpdateReq) => {
  return requestClient.post<HrBaseResp<Certificate>>(
    '/hr-api/certificate/update',
    params,
  );
};
