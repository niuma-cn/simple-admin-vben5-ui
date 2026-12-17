import type {
  CreateCertificateReq,
  CertificateInfo,
  ListCertificatesReqParams,
  ListCertificatesResp as CertificateListRespGen,
} from '#/api/generated/hrComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/hr/api/hr.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** 证书资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export type Certificate = CertificateInfo;

/** 证书列表参数（页码 + 扁平筛选）。 */
export type CertificateListReq = ListCertificatesReqParams;

export type ListCertificatesResp = CertificateListRespGen;

export type CertificateSaveReq = CreateCertificateReq;

// 本地：泛型响应包装，生成文件无对应类型。
interface HrBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const CERTIFICATES_URL = '/hr-api/v1/certificates';

/** 证书列表。 */
export const getCertificateList = (params: CertificateListReq) => {
  return requestClient.get<HrBaseResp<ListCertificatesResp>>(CERTIFICATES_URL, {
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
