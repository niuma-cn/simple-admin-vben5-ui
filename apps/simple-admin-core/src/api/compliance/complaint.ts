import type {
  ComplaintInfo,
  ListComplaintsReqParams,
  ListComplaintsResp as ComplaintListRespGen,
} from '#/api/generated/complianceComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/compliance/api/compliance.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** 合规投诉资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
// 契约 thirdPartyFlag 是 *int64（可空），生成类型写成了 number，这里补回 null。
export type ComplianceComplaint = Omit<ComplaintInfo, 'thirdPartyFlag'> & {
  thirdPartyFlag: null | number;
};

/** 投诉列表参数（页码 + 扁平筛选）。 */
// 业务人员 ID 用 string 传雪花 ID，生成类型是 number，这里覆盖回 string。
export type ComplaintListReq = Omit<ListComplaintsReqParams, 'employeeId'> & {
  employeeId?: string;
};

export type ListComplaintsResp = Omit<ComplaintListRespGen, 'data'> & {
  data: ComplianceComplaint[];
};

// 本地：泛型响应包装，生成文件无对应类型。
interface ComplianceBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 机构投诉记录。 */
export const getComplaintList = (params: ComplaintListReq) => {
  return requestClient.get<ComplianceBaseResp<ListComplaintsResp>>(
    '/compliance-api/v1/complaints',
    { params },
  );
};
