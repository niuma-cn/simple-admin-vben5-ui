import { requestClient } from '#/api/request';

/** 优惠券资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export interface Coupon {
  amount: string;
  claimedCount: number;
  couponName: string;
  couponNo: string;
  createTime: string;
  id: string;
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

/** 优惠券列表参数（页码 + 扁平筛选）。 */
export interface CouponListReq {
  page?: number;
  pageSize?: number;
  keyword?: string;
  couponNo?: string;
  status?: number;
  validity?: number;
  validFrom?: string;
  validTo?: string;
  amount?: string;
  updaterName?: string;
  createTimeStart?: string;
  createTimeEnd?: string;
  updateTimeStart?: string;
  updateTimeEnd?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CouponListResp {
  data: Coupon[];
  total: number;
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

/** 优惠券列表。 */
export const getCouponList = (params: CouponListReq) => {
  return requestClient.get<OrderBaseResp<CouponListResp>>(COUPONS_URL, {
    params,
  });
};

/** 创建：券 ID 由服务端生成。 */
export const createCoupon = (data: CouponSaveReq) => {
  return requestClient.post<OrderBaseResp<Coupon>>(COUPONS_URL, data);
};

/** 局部更新：只提交需要变更的字段。 */
export const updateCoupon = (id: string, data: Partial<CouponSaveReq>) => {
  return requestClient.request<OrderBaseResp<Coupon>>(`${COUPONS_URL}/${id}`, {
    data,
    method: 'PATCH',
  });
};

/** 上架（1）/下架（2）（资源子路径）。 */
export const setCouponStatus = (id: string, status: number) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    `${COUPONS_URL}/${id}/status`,
    { status },
  );
};

/** 作废（资源子路径，幂等）。 */
export const invalidateCoupon = (id: string) => {
  return requestClient.post<OrderBaseResp<Coupon>>(
    `${COUPONS_URL}/${id}/invalidate`,
    {},
  );
};

/** 统一把资源 id 转成字符串。 */
export const couponId = (id?: number | string) => String(id ?? '');
