import { requestClient } from '#/api/request';

/** 订单列表项（对齐参考系统 oms order/page 响应，金额为元字符串）。 */
export interface OrderPayment {
  auditResult: string;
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

export interface OrderPaymentListReq {
  ageOver70?: boolean;
  isNewOrder?: number;
  orderNo?: string;
  orderPayDateEnd?: string;
  orderPayDateStart?: string;
  orderStatus?: number;
  orderTurnover?: string;
  page?: number;
  pageSize?: number;
  payDateEnd?: string;
  payDateStart?: string;
  productBmid?: number[];
  productDept?: string;
  refundFinishTimeEnd?: string;
  refundFinishTimeStart?: string;
  scene?: number;
  serviceStatus?: number;
  signDateEnd?: string;
  signDateStart?: string;
  signStatus?: string;
  skuId?: number[];
  skuName?: string;
  ytPassTimeEnd?: string;
  ytPassTimeStart?: string;
  salesman?: string;
  sortField?: string;
  sortOrder?: string;
  spuId?: number[];
  status?: number;
  teacher?: string[];
  userKeyword?: string;
  customerServiceTeacher?: string[];
}

export interface OrderPaymentListResp {
  data: OrderPayment[];
  total: number;
}

interface OrderBaseResp<T> {
  code: number;
  data: T;
  msg: string;
}

/** 订单列表：对齐参考系统缴费列表 /order/list 的搜索条件。 */
export const getOrderList = (params: OrderPaymentListReq) => {
  return requestClient.post<OrderBaseResp<OrderPaymentListResp>>(
    '/order-api/order/list',
    params,
  );
};
