import { requestClient } from '#/api/request';

/** 订单列表项（对齐参考系统 oms order/page 响应，金额为元字符串）。 */
export interface OrderPayment {
  auditResult: string;
  name: string;
  blackListRemark: string;
  buyDays: number;
  contractEndTime: string;
  contractStartTime: string;
  contractStatus: number;
  createTime: string;
  customerAccount: string;
  customerAge: number;
  customerName: string;
  customerSource: string;
  giftDays: number;
  hasTransferFlow: boolean;
  hasUpgradeSku: boolean;
  id: number;
  orderDept: string;
  orderMoney: string;
  orderNo: string;
  orderSource: number;
  orderStatus: number;
  orderTurnover: string[];
  orderOwnerBusinessCode: string;
  newOrderCustomerServiceTeacher: string;
  newOrderDeptName: string;
  newOrderSalesman: string;
  newOrderOwnerBusinessCode: string;
  newOrderDirectorName: string;
  originOrderNo: string;
  payDate: string;
  payMoney: string;
  productDept: string;
  productName: string;
  refundFlg: boolean;
  refundMoney: string;
  refundNo: string;
  refundStatus: number;
  remark: string;
  salesPerformanceUser: string;
  salesman: string;
  serviceDays: number;
  serviceStatus: number;
  serviceStatusText: string;
  signStatus: number;
  signTime: string;
  skuId: number;
  skuName: string;
  teachers: string;
  updateTime: string;
  ytAuditResult: string;
  ytAuditTime: string;
  ytAuditRemark: string;
  retentionAuditor: string;
  retentionAuditTime: string;
  retentionAuditRemark: string;
  payWayName: string;
  contractTerm: string;
  contractRejectReason: string;
  orderOwnerName: string;
  directorName: string;
  updaterName: string;
}

/** AIP-158/160/132 列表参数；scene 是视图范围（1 缴费列表 / 2 全部订单）。 */
export interface OrderPaymentListReq {
  filter?: string;
  order_by?: string;
  page_size?: number;
  page_token?: string;
  scene?: number;
}

export interface OrderPaymentListResp {
  nextPageToken: string;
  orders: OrderPayment[];
  totalSize: number;
}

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
