import { requestClient } from '#/api/request';

/** 优惠券资源（AIP-122，资源名形如 coupons/123）。 */
export interface Coupon {
  amount: string;
  claimedCount: number;
  couponName: string;
  couponNo: string;
  createTime: string;
  /** 雪花 ID：json-bigint 以字符串返回大数，避免 JS 精度丢失。 */
  id: number | string;
  name: string;
  orderPath: string;
  status: number;
  updateTime: string;
  updaterName: string;
  usableDepts: string[];
  usableProducts: string;
  usedCount: number;
  validFrom: string;
  validTo: string;
  validity: number;
}

/** AIP-158/160/132 列表参数。 */
export interface CouponListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
}

export interface CouponListResp {
  coupons: Coupon[];
  nextPageToken: string;
  totalSize: number;
}

export interface CouponSaveReq {
  amount: string;
  couponName: string;
  orderPath: string;
  status?: number;
  usableDepts?: string[];
  usableProducts?: string;
  validFrom: string;
  validTo: string;
  validity?: number;
}

interface OrderBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const COUPONS_URL = '/order-api/v1/coupons';

/** 优惠券列表（AIP-158/160/132）。 */
export const getCouponList = (params: CouponListReq) => {
  return requestClient.get<OrderBaseResp<CouponListResp>>(COUPONS_URL, {
    params,
  });
};

/** 创建（AIP-133）：券 ID 由服务端生成。 */
export const createCoupon = (data: CouponSaveReq) => {
  return requestClient.post<OrderBaseResp<Coupon>>(COUPONS_URL, data);
};

/** 局部更新（AIP-134）。 */
export const updateCoupon = (
  id: string,
  data: CouponSaveReq,
  updateMask?: string,
) => {
  return requestClient.request<OrderBaseResp<Coupon>>(`${COUPONS_URL}/${id}`, {
    data,
    method: 'PATCH',
    params: updateMask ? { update_mask: updateMask } : undefined,
  });
};

/** 上架（1）/下架（2）（方案 C 子路径）。 */
export const setCouponStatus = (id: string, status: number) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    `${COUPONS_URL}/${id}/status`,
    { status },
  );
};

/** 作废（方案 C 子路径，幂等）。 */
export const invalidateCoupon = (id: string) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    `${COUPONS_URL}/${id}/invalidate`,
    {},
  );
};

/** 从资源名里取末段 id（coupons/123 → 123）。 */
export const couponId = (name?: string) => (name ?? '').split('/').pop() ?? '';
