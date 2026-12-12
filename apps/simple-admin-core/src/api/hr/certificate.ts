import { requestClient } from '#/api/request';

/** 证书资源（AIP-122，资源名形如 certificates/123）。 */
export interface Certificate {
  name: string;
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
}

/** AIP-158/160/132 列表参数。 */
export interface CertificateListReq {
  page_size?: number;
  page_token?: string;
  filter?: string;
  order_by?: string;
}

export interface CertificateListResp {
  certificates: Certificate[];
  nextPageToken: string;
  totalSize: number;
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

/** 证书列表（AIP-158/160/132）。 */
export const getCertificateList = (params: CertificateListReq) => {
  return requestClient.get<HrBaseResp<CertificateListResp>>(CERTIFICATES_URL, {
    params,
  });
};

/** 创建证书（AIP-133）。 */
export const createCertificate = (data: CertificateSaveReq) => {
  return requestClient.post<HrBaseResp<Certificate>>(CERTIFICATES_URL, data);
};

/** 局部更新证书（AIP-134）。 */
export const updateCertificate = (
  id: string,
  data: CertificateSaveReq,
  updateMask?: string,
) => {
  return requestClient.request<HrBaseResp<Certificate>>(
    `${CERTIFICATES_URL}/${id}`,
    {
      data,
      method: 'PATCH',
      params: updateMask ? { update_mask: updateMask } : undefined,
    },
  );
};

/** 从资源名里取末段 id（certificates/123 → 123）。 */
export const certificateId = (name?: string) =>
  (name ?? '').split('/').pop() ?? '';
