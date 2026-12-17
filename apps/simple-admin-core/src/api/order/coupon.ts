import type {
  CreateCouponReq,
  CouponInfo,
  ListCouponsReqParams,
  ListCouponsResp as GenCouponListResp,
} from '#/api/generated/orderComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/order/api/order.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** 优惠券资源；id 为雪花 ID 字符串，避免 JS 精度丢失。 */
export type Coupon = CouponInfo;

/** 优惠券列表参数（页码 + 扁平筛选）。 */
export type CouponListReq = ListCouponsReqParams & {
  sortOrder?: 'asc' | 'desc';
};

export type ListCouponsResp = GenCouponListResp;

export type CouponSaveReq = CreateCouponReq;

// 本地：泛型响应包装，生成文件无对应类型。
interface OrderBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

const COUPONS_URL = '/order-api/v1/coupons';

/** 优惠券列表。 */
export const getCouponList = (params: CouponListReq) => {
  return requestClient.get<OrderBaseResp<ListCouponsResp>>(COUPONS_URL, {
    params,
  });
};

/** 创建：券 ID 由服务端生成。 */
export const createCoupon = (data: CouponSaveReq) => {
  return requestClient.post<OrderBaseResp<Coupon>>(COUPONS_URL, data);
};

/** 整表单更新 + 乐观锁：version 为打开表单时读到的版本号，冲突返回 409。 */
export const updateCoupon = (
  id: string,
  data: CouponSaveReq & { version: number },
) => {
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
