import { requestClient } from '#/api/request';

/** 证书资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface Certificate {
  id: string;
  employeeName: string;
  userAccount: string;
  employeeNo: string;
  deptName: string;
  positionName: string;
  certificateNo: string;
  certificateType: string;
  passedSubjects: string;
  status: number;
  acquiredDate: string;
  transferDate: string;
  updaterName: string;
  createTime: string;
  updateTime: string;
  code: number;
  /** 乐观锁版本号：更新时原样回传，服务端不匹配返回 409。 */
  version: number;
}

/** 证书列表参数（页码 + 扁平筛选）。 */
export interface CertificateListReq {
  page?: number;
  pageSize?: number;
  name?: string;
  userAccount?: string;
  employeeNo?: string;
  deptName?: string;
  positionName?: string;
  certificateNo?: string;
  certificateType?: string;
  passedSubjects?: string;
  status?: number;
  acquiredDateStart?: string;
  acquiredDateEnd?: string;
  transferDateStart?: string;
  transferDateEnd?: string;
  updaterName?: string;
  createTimeStart?: string;
  createTimeEnd?: string;
  updateTimeStart?: string;
  updateTimeEnd?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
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
  employeeName: string;
  passedSubjects?: string;
  positionName?: string;
  status?: number;
  transferDate?: string;
  userAccount?: string;
}

interface HrBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const CERTIFICATES_URL = '/hr-api/v1/certificates';

/** 证书列表。 */
export const getCertificateList = (params: CertificateListReq) => {
  return requestClient.get<HrBaseResp<CertificateListResp>>(CERTIFICATES_URL, {
    params,
  });
};

/** 创建证书。 */
export const createCertificate = (data: CertificateSaveReq) => {
  return requestClient.post<HrBaseResp<Certificate>>(CERTIFICATES_URL, data);
};

/** 整表单更新 + 乐观锁：version 为打开表单时读到的版本号，冲突返回 409。 */
export const updateCertificate = (
  id: string,
  data: CertificateSaveReq & { version: number },
) => {
  return requestClient.request<HrBaseResp<Certificate>>(
    `${CERTIFICATES_URL}/${id}`,
    { data, method: 'PATCH' },
  );
};

/** 统一把资源 id 转成字符串。 */
export const certificateId = (id?: number | string) => String(id ?? '');
