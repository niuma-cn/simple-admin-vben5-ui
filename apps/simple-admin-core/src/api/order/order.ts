import type {
  OrderInfo,
  ListOrdersReqParams,
  ListOrdersResp,
} from '#/api/generated/orderComponents';

import { requestClient } from '#/api/request';

// 类型真源是 service/order/api/order.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
/** 订单列表项（金额为元字符串）。 */
export type OrderPayment = OrderInfo;

/** 订单列表参数（页码 + 扁平筛选）；scene 是视图范围（1 缴费列表 / 2 全部订单）。 */
export type OrderPaymentListReq = ListOrdersReqParams & {
  sortOrder?: 'asc' | 'desc';
};

export type OrderPaymentListResp = ListOrdersResp;

// 本地：泛型响应包装，生成文件无对应类型。
interface OrderBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 订单列表：对齐参考系统缴费列表 /order/list 的搜索条件。 */
export const getOrderList = (params: OrderPaymentListReq) => {
  return requestClient.get<OrderBaseResp<OrderPaymentListResp>>(
    '/order-api/v1/orders',
    { params },
  );
};
