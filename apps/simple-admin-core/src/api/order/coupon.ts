import { requestClient } from '#/api/request';

/** 优惠券列表项（与 service/order/api 契约一致）。 */
export interface Coupon {
  amount: string;
  claimedCount: number;
  couponNo: string;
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

export interface CouponListReq {
  name?: string;
  page?: number;
  pageSize?: number;
  status?: number;
  validFrom?: string;
  validTo?: string;
  validity?: number;
}

export interface CouponListResp {
  data: Coupon[];
  total: number;
}

export interface CouponCreateReq {
  amount: string;
  name: string;
  orderPath: string;
  status?: number;
  usableDepts?: string[];
  usableProducts?: string;
  validFrom: string;
  validTo: string;
  validity?: number;
}

export interface CouponUpdateReq extends CouponCreateReq {
  id: string;
}

export interface CouponStatusReq {
  id: string;
  status: number;
}

interface OrderBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 优惠券列表：名称/券 ID、状态、有效期区间、有效性筛选。 */
export const getCouponList = (params: CouponListReq) => {
  return requestClient.post<OrderBaseResp<CouponListResp>>(
    '/order-api/product/coupon/list',
    params,
  );
};

/** 新建优惠券：券 ID 由服务端生成。 */
export const createCoupon = (params: CouponCreateReq) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    '/order-api/product/coupon/create',
    params,
  );
};

/** 编辑优惠券。 */
export const updateCoupon = (params: CouponUpdateReq) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    '/order-api/product/coupon/update',
    params,
  );
};

/** 上架（1）/下架（2）。 */
export const setCouponStatus = (params: CouponStatusReq) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    '/order-api/product/coupon/status',
    params,
  );
};

/** 作废优惠券（幂等）。 */
export const invalidateCoupon = (id: string) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    '/order-api/product/coupon/invalidate',
    { id },
  );
};
