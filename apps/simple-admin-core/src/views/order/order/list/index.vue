<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import type { OrderPayment } from '#/api/order/order';

import { h, ref } from 'vue';

import { Page } from '@vben/common-ui';

import dayjs from 'dayjs';

import { Button, message, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { z } from '#/adapter/form';
import { getOrderList } from '#/api/order/order';
import { andFilter, quote, toRfc3339 } from '#/utils/aip';

defineOptions({
  name: 'OrderPaymentList',
});

/** 订单状态字典（与参考系统一致：码值原值返回，前端映射标签）。 */
const ORDER_STATUS: Record<number, string> = {
  1010: '待支付',
  1015: '支付待确认',
  1020: '部分支付',
  1030: '已支付',
  1040: '撞单',
  1041: '撞单已解除',
  1050: '已签约',
  1060: '已取消',
  1070: '分期退款中',
  1071: '退款中',
  1080: '部分退款',
  1081: '已退款',
  1777: '退款待签约',
};

/** 订单状态 Tag 颜色。 */
const ORDER_STATUS_COLOR: Record<number, string> = {
  1010: 'default',
  1015: 'default',
  1020: 'orange',
  1030: 'green',
  1040: 'red',
  1041: 'green',
  1050: 'green',
  1060: 'default',
  1070: 'orange',
  1071: 'orange',
  1080: 'orange',
  1081: 'red',
  1777: 'orange',
};

/** 缴费列表页的订单状态筛选子集（与参考系统 paid Tab 一致）。 */
const ORDER_STATUS_OPTIONS = [
  1030, 1040, 1041, 1050, 1070, 1071, 1080, 1081, 1777,
].map((value) => ({ label: ORDER_STATUS[value], value }));

/** 订单来源字典。 */
const ORDER_SOURCE: Record<number, string> = {
  1: '直播间',
  2: '圈子',
  3: 'APP',
  4: '侧边栏',
};

/** 签约状态筛选选项（与参考系统筛选一致）。 */
const SIGN_STATUS_OPTIONS = [
  { label: '未签约', value: 0 },
  { label: '已签约', value: 1 },
  { label: '待风测', value: 2 },
];

/** 签约状态列展示字典（与参考系统列表展示一致）。 */
const SIGN_STATUS_DISPLAY: Record<number, { color: string; label: string }> = {
  0: { color: 'gray', label: '未签约' },
  1: { color: 'green', label: '已签约' },
  5: { color: 'default', label: '审核未通过' },
  10: { color: 'blue', label: '审核通过' },
};

/** 服务状态字典；0 视为未激活。 */
const SERVICE_STATUS: Record<number, string> = {
  1: '未激活',
  2: '服务中',
  3: '暂停中',
  4: '已终止',
  5: '已过期',
  6: '已冻结',
};
const SERVICE_STATUS_OPTIONS = Object.entries(SERVICE_STATUS).map(
  ([value, label]) => ({ label, value: Number(value) }),
);

/** 合同状态列展示字典。 */
const CONTRACT_STATUS_DISPLAY: Record<
  number,
  { color: string; label: string }
> = {
  0: { color: 'gray', label: '未签约' },
  1: { color: 'green', label: '已签约' },
  5: { color: 'default', label: '审核未通过' },
  10: { color: 'blue', label: '审核通过' },
};

/** 时间类型与入参映射（与参考系统 timeFilter 一致）。 */
const TIME_TYPE_OPTIONS = [
  { label: '下单时间', value: 'created' },
  { label: '支付时间', value: 'payment' },
  { label: '签约时间', value: 'signed' },
  { label: '一通通过时间', value: 'firstCallPassed' },
  { label: '退费时间', value: 'refundSucceeded' },
];
/** 时间类型 → AIP filter 字段路径。 */
const TIME_TYPE_FIELDS: Record<string, string> = {
  created: 'create_time',
  firstCallPassed: 'yt_pass_time',
  payment: 'pay_date',
  refundSucceeded: 'refund_finish_time',
  signed: 'sign_time',
};

/** 列字段 → AIP order_by 字段路径。 */
const SORT_FIELDS: Record<string, string> = {
  createTime: 'create_time',
  payDate: 'pay_date',
  payMoney: 'pay_money',
  signTime: 'sign_time',
};

/** 默认时间范围：当月（与参考系统 current-month-range 一致）。 */
function currentMonthRange(): [string, string] {
  const now = dayjs();
  return [
    now.startOf('month').format('YYYY-MM-DD 00:00:00'),
    now.endOf('month').format('YYYY-MM-DD 23:59:59'),
  ];
}

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Select',
      componentProps: {
        allowClear: false,
        options: TIME_TYPE_OPTIONS,
        placeholder: '时间类型',
      },
      defaultValue: 'created',
      fieldName: 'timeType',
      label: '时间类型',
    },
    {
      component: 'RangePicker',
      componentProps: {
        allowClear: true,
        showTime: { format: 'HH:mm' },
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
      },
      defaultValue: currentMonthRange(),
      fieldName: 'timeRange',
      label: '时间范围',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: '是', value: 1 },
          { label: '否', value: 0 },
        ],
        placeholder: '请选择是否新单',
      },
      fieldName: 'isNewOrder',
      label: '是否新单',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入完整账号或姓名' },
      fieldName: 'keyword',
      label: '账号/姓名',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入完整订单号' },
      fieldName: 'orderNo',
      label: '订单号',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入完整支付流水号' },
      fieldName: 'orderTurnover',
      label: '支付流水号',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: ORDER_STATUS_OPTIONS,
        placeholder: '请选择订单状态',
      },
      fieldName: 'status',
      label: '订单状态',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: SIGN_STATUS_OPTIONS,
        placeholder: '请选择签约状态',
      },
      fieldName: 'signStatus',
      label: '签约状态',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: SERVICE_STATUS_OPTIONS,
        placeholder: '请选择服务状态',
      },
      fieldName: 'serviceStatus',
      label: '服务状态',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请选择商品或规格' },
      fieldName: 'skuName',
      label: '商品名称',
      rules: z.string().max(128).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请选择' },
      fieldName: 'productDept',
      label: '商品归属',
      rules: z.string().max(128).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请选择关联老师' },
      fieldName: 'teacher',
      label: '关联老师',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请选择客服老师' },
      fieldName: 'customerServiceTeacher',
      label: '客服老师',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请选择下单销售' },
      fieldName: 'salesman',
      label: '下单销售',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Switch',
      componentProps: { checkedChildren: '是', unCheckedChildren: '否' },
      defaultValue: false,
      fieldName: 'ageOver70',
      label: '大于70岁',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

/** 状态 Tag 渲染。 */
function statusTag(
  value: number,
  dict: Record<number, { color: string; label: string }>,
) {
  const item = dict[value];
  if (!item) {
    return '';
  }
  return h(Tag, { color: item.color }, () => item.label);
}

/** 码值 Tag 渲染。 */
function dictTag(
  value: number,
  dict: Record<number, string>,
  color: Record<number, string>,
) {
  const label = dict[value];
  if (!label) {
    return '';
  }
  return h(Tag, { color: color[value] ?? 'default' }, () => label);
}

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

/** 表单筛选 → AIP-160 filter 表达式。 */
function buildFilter(values: Record<string, any>) {
  const text = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';
  const parts: string[] = [];

  const keyword = text(values.keyword);
  if (keyword) {
    parts.push(
      `(customer_account = ${quote(keyword)} OR customer_name = ${quote(keyword)})`,
    );
  }
  const orderNo = text(values.orderNo);
  if (orderNo) parts.push(`order_no = ${quote(orderNo)}`);
  const turnover = text(values.orderTurnover);
  if (turnover) parts.push(`order_turnover:${quote(turnover)}`);
  if (typeof values.status === 'number') {
    parts.push(`status = ${values.status}`);
  }
  if (
    values.signStatus !== undefined &&
    values.signStatus !== null &&
    values.signStatus !== ''
  ) {
    parts.push(`sign_status = ${Number(values.signStatus)}`);
  }
  if (typeof values.serviceStatus === 'number') {
    parts.push(`service_status = ${values.serviceStatus}`);
  }
  const skuName = text(values.skuName);
  if (skuName) {
    parts.push(
      `(sku_name:${quote(skuName)} OR product_name:${quote(skuName)})`,
    );
  }
  const productDept = text(values.productDept);
  if (productDept) parts.push(`product_dept:${quote(productDept)}`);
  const teacher = text(values.teacher);
  if (teacher) parts.push(`teachers = ${quote(teacher)}`);
  const serviceTeacher = text(values.customerServiceTeacher);
  if (serviceTeacher) {
    parts.push(`customer_service_teacher = ${quote(serviceTeacher)}`);
  }
  const salesman = text(values.salesman);
  if (salesman) parts.push(`salesman:${quote(salesman)}`);

  if (values.isNewOrder === 1) parts.push(`origin_order_no = ""`);
  if (values.isNewOrder === 0) parts.push(`origin_order_no != ""`);
  if (values.ageOver70 === true) parts.push(`customer_age > 70`);

  const timeField =
    TIME_TYPE_FIELDS[values.timeType as string] ?? 'create_time';
  const [start, end] = Array.isArray(values.timeRange)
    ? (values.timeRange as string[])
    : [];
  if (start) parts.push(`${timeField} >= ${quote(toRfc3339(start))}`);
  if (end) parts.push(`${timeField} <= ${quote(toRfc3339(end))}`);

  return andFilter(parts);
}

const gridOptions: VxeGridProps<OrderPayment> = {
  // 列顺序与参考系统管理端缴费列表（列设置顺序）一致，便于逐列核对。
  columns: [
    { fixed: 'left', title: '序号', type: 'seq', width: 100 },
    {
      field: 'customerAccount',
      width: 150,
      title: '账号',
      slots: {
        default: ({ row }) =>
          row.customerAccount
            ? h(
                Button,
                {
                  size: 'small',
                  type: 'link',
                  onClick: () =>
                    message.info(`客户「${row.customerAccount}」画像待实现`),
                },
                () => row.customerAccount,
              )
            : '',
      },
    },
    { field: 'customerName', width: 80, title: '姓名' },
    {
      field: 'customerAge',
      width: 60,
      title: '年龄',
      slots: {
        default: ({ row }) => {
          if (
            row.customerAge === null ||
            row.customerAge === undefined ||
            row.customerAge === 0
          ) {
            return '';
          }
          const red = row.customerAge > 73;
          return h(
            'span',
            red
              ? { class: 'font-medium', style: { color: '#cf1322' } }
              : undefined,
            () => String(row.customerAge),
          );
        },
      },
    },
    {
      field: 'customerSource',
      width: 110,
      title: '客户来源',
      slots: {
        default: ({ row }) =>
          row.customerSource ? h(Tag, {}, () => row.customerSource) : '',
      },
    },
    {
      field: 'blackListRemark',
      width: 180,
      showOverflow: 'tooltip',
      title: '黑名单备注',
      slots: {
        default: ({ row }) =>
          row.blackListRemark
            ? h(
                'span',
                { style: { color: '#cf1322', fontWeight: 500 } },
                row.blackListRemark,
              )
            : '',
      },
    },
    { field: 'orderNo', width: 220, title: '订单号' },
    {
      field: 'orderStatus',
      width: 120,
      title: '订单状态',
      slots: {
        default: ({ row }) =>
          dictTag(row.orderStatus, ORDER_STATUS, ORDER_STATUS_COLOR),
      },
    },
    {
      field: 'orderSource',
      width: 120,
      title: '订单来源',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        cellValue === undefined ? '' : (ORDER_SOURCE[cellValue] ?? ''),
    },
    { field: 'createTime', sortable: true, width: 140, title: '下单时间' },
    {
      field: 'skuName',
      minWidth: 218,
      title: '商品名称',
      showOverflow: 'tooltip',
    },
    {
      field: 'productDept',
      width: 118,
      title: '商品归属部门',
      slots: {
        default: ({ row }) =>
          row.productDept
            ? h(Tag, { color: 'blue' }, () => row.productDept)
            : '',
      },
    },
    { field: 'teachers', minWidth: 100, title: '关联老师' },
    {
      field: 'serviceStatus',
      width: 120,
      title: '服务状态',
      slots: {
        default: ({ row }) => {
          // 0 视为未激活；有文本时优先展示后端文本。
          if (row.serviceStatus === 0 || row.serviceStatus === 1) {
            return h(Tag, { color: 'default' }, () => '未激活');
          }
          if (row.serviceStatus === 6) {
            return h(Tag, { color: 'red' }, () => '已冻结');
          }
          const label =
            row.serviceStatusText?.trim() || SERVICE_STATUS[row.serviceStatus];
          return label ? h(Tag, { color: 'green' }, () => label) : '';
        },
      },
    },
    {
      field: 'serviceDays',
      width: 90,
      title: '服务期(天)',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        cellValue ? String(cellValue) : '',
    },
    {
      field: 'giftDays',
      width: 90,
      title: '赠送天数',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        cellValue && cellValue > 0 ? String(cellValue) : '',
    },
    { field: 'customerServiceTeacher', minWidth: 100, title: '客服老师' },
    { field: 'orderDept', width: 100, title: '下单部门' },
    { field: 'salesman', width: 90, title: '下单销售' },
    { field: 'orderOwnerName', width: 120, title: '订单归属人' },
    {
      field: 'orderOwnerBusinessCode',
      width: 160,
      title: '订单归属人业务编码',
    },
    { field: 'directorName', width: 100, title: '主任' },
    { field: 'salesPerformanceUser', width: 90, title: '业绩归属' },
    {
      field: 'newOrderCustomerServiceTeacher',
      width: 130,
      title: '新单客服老师',
    },
    { field: 'newOrderDeptName', width: 140, title: '新单部门' },
    { field: 'newOrderSalesman', width: 120, title: '新单业务员' },
    {
      field: 'newOrderOwnerBusinessCode',
      width: 160,
      title: '新单归属人业务编码',
    },
    { field: 'newOrderDirectorName', width: 120, title: '新单主任' },
    { field: 'payWayName', width: 150, title: '支付方式' },
    { field: 'payMoney', sortable: true, width: 122, title: '支付金额(元)' },
    { field: 'refundMoney', width: 122, title: '退费金额' },
    {
      field: 'orderTurnover',
      minWidth: 280,
      title: '支付流水号',
      slots: {
        default: ({ row }) =>
          h(
            'div',
            { class: 'flex flex-col' },
            (row.orderTurnover ?? []).map((item) =>
              h('span', { class: 'whitespace-nowrap' }, item),
            ),
          ),
      },
    },
    { field: 'payDate', sortable: true, width: 140, title: '支付时间' },
    {
      field: 'signStatus',
      width: 120,
      title: '签约状态',
      slots: {
        default: ({ row }) => statusTag(row.signStatus, SIGN_STATUS_DISPLAY),
      },
    },
    { field: 'signTime', width: 140, title: '签约时间' },
    {
      field: 'contractStatus',
      width: 100,
      title: '合同状态',
      slots: {
        default: ({ row }) =>
          statusTag(row.contractStatus, CONTRACT_STATUS_DISPLAY),
      },
    },
    { field: 'contractStartTime', width: 140, title: '合同开始时间' },
    { field: 'contractEndTime', width: 140, title: '合同结束时间' },
    {
      field: 'contractTerm',
      width: 130,
      title: '合同期限',
      showOverflow: 'tooltip',
    },
    {
      field: 'contractRejectReason',
      width: 180,
      title: '合同未通过的原因',
      showOverflow: 'tooltip',
    },
    { field: 'ytAuditResult', width: 90, title: '一通审核' },
    { field: 'ytAuditTime', width: 140, title: '一通时间' },
    {
      field: 'ytAuditRemark',
      width: 180,
      title: '一通备注',
      showOverflow: 'tooltip',
    },
    { field: 'auditResult', width: 90, title: '留痕审核' },
    { field: 'retentionAuditor', width: 130, title: '留痕审核人员' },
    { field: 'retentionAuditTime', width: 140, title: '留痕审核时间' },
    {
      field: 'retentionAuditRemark',
      width: 180,
      title: '留痕备注',
      showOverflow: 'tooltip',
    },
    { field: 'remark', width: 180, title: '订单备注', showOverflow: 'tooltip' },
    { field: 'updaterName', width: 158, title: '更新人' },
    { field: 'updateTime', width: 150, title: '更新时间' },
    {
      fixed: 'right',
      slots: {
        default: ({ row }) =>
          h(
            Button,
            {
              size: 'small',
              type: 'link',
              onClick: () =>
                message.info(`订单「${row.orderNo || '-'}」详情待实现`),
            },
            () => '详情',
          ),
      },
      title: '操作',
      width: 280,
    },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    layouts: ['PrevPage', 'NextPage', 'Total'],
    pageSize: 20,
  },
  proxyConfig: {
    ajax: {
      query: async ({ page, sort }, formValues) => {
        if (page.currentPage === 1) {
          pageTokens.value = [''];
        }
        const token = pageTokens.value[page.currentPage - 1] ?? '';
        const sortField = sort?.field
          ? (SORT_FIELDS[sort.field] ?? sort.field)
          : 'create_time';

        const res = await getOrderList({
          filter:
            buildFilter((formValues ?? {}) as Record<string, any>) || undefined,
          order_by: `${sortField} ${sort?.order === 'asc' ? 'asc' : 'desc'}`,
          page_size: page.pageSize,
          page_token: token || undefined,
          scene: 1,
        });

        const payload = res.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.orders, total: payload.totalSize };
      },
    },
  },
};

const [Grid] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
</script>

<template>
  <Page auto-content-height>
    <Grid />
  </Page>
</template>
