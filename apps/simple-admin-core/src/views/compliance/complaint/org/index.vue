<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import type { ComplianceComplaint } from '#/api/compliance/complaint';

import { h, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { EditOutlined } from '@ant-design/icons-vue';
import { Button, message, Tooltip } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { z } from '#/adapter/form';
import { getComplaintList } from '#/api/compliance/complaint';
import { andFilter, quote } from '#/utils/aip';

defineOptions({
  name: 'ComplianceComplaintList',
});

/** 字典与参考系统一致：后端返回码值，前端映射中文标签。 */
const GENDER: Record<number, string> = { 1: '男', 2: '女' };
const SUBMIT_CHANNEL: Record<number, string> = {
  1: '证监局',
  2: '热线或官网',
  3: '其他',
  4: '报警',
  5: '微信',
  6: '内诉',
};
const REASON: Record<number, string> = {
  1: '虚假宣传等',
  2: '投资亏损',
  3: '承诺收益',
  4: '频繁缴费',
  5: '服务态度差',
  6: '其他',
};
const VIOLATION_STAGE: Record<number, string> = {
  1: '业务推广',
  2: '客户招揽',
  3: '合同签署',
  4: '投资建议提供',
  5: '信息披露',
  6: '风险提示',
  7: '客户服务与体验',
  8: '其他业务环节投诉',
};
const VIOLATION_CIRCUMSTANCE: Record<number, string> = {
  1: '承诺收益',
  2: '虚假',
  3: '不实或误导性宣传',
  4: '无证指导',
  5: '其他',
};
const THIRD_PARTY: Record<number, string> = { 0: '否', 1: '是' };
const PROGRESS: Record<number, string> = { 1: '处理中', 2: '和解' };
const PROCESS_RESULT: Record<number, string> = {
  1: '处理中',
  2: '已处理',
  3: '已退费',
  4: '工单完结',
  5: '协商中',
  6: '已撤诉',
  7: '继续合作',
};
/** 内诉的处理结果字典与外部投诉不同（参考系统按 complaintCategory 切换）。 */
const INTERNAL_PROCESS_RESULT: Record<number, string> = {
  1: '继续跟踪',
  2: '退费中',
  3: '已安抚',
  4: '已退费',
  5: '暂时安抚',
};

/** 目标页「处理结果」筛选选项。 */
const PROCESS_RESULT_OPTIONS = [
  { label: '继续跟踪', value: 1 },
  { label: '退费中', value: 2 },
  { label: '已安抚', value: 3 },
  { label: '已退费', value: 4 },
  { label: '暂时安抚', value: 5 },
];

/** 空字符串/空值统一显示 "-"，与参考系统列表一致。 */
function dash(value?: null | number | string) {
  if (value === undefined || value === null) {
    return '-';
  }
  const text = String(value).trim();
  return text === '' ? '-' : text;
}

/** 码值字典映射；未命中显示 "-"。 */
function dictText(map: Record<number, string>, value?: null | number) {
  if (value === undefined || value === null) {
    return '-';
  }
  return map[value] ?? '-';
}

/** 金额以分存储，展示为「元」。 */
function amountText(cents?: null | number) {
  if (cents === undefined || cents === null) {
    return '-';
  }
  return `${(cents / 100).toFixed(2)}元`;
}

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'clientName',
      label: '客户姓名',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'clientAccount',
      label: '客户账号',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: PROCESS_RESULT_OPTIONS,
        placeholder: '请选择',
      },
      fieldName: 'processResult',
      label: '处理结果',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: Object.entries(SUBMIT_CHANNEL).map(([value, label]) => ({
          label,
          value: Number(value),
        })),
        placeholder: '请选择',
      },
      fieldName: 'submitChannel',
      label: '上报渠道',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'orderNo',
      label: '订单ID',
      rules: z.string().max(64).optional(),
    },
    {
      component: 'InputNumber',
      componentProps: { allowClear: true, min: 0 },
      fieldName: 'employeeId',
      label: '业务人员',
      rules: z.number().min(0).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'deptName',
      label: '机构部门',
      rules: z.string().max(128).optional(),
    },
    {
      component: 'RangePicker',
      componentProps: {
        allowClear: true,
        placeholder: ['开始日期', '结束日期'],
        valueFormat: 'YYYY-MM-DD',
      },
      fieldName: 'requestDateRange',
      label: '登记日期',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

const gridOptions: VxeGridProps<ComplianceComplaint> = {
  columns: [
    { fixed: 'left', title: '序号', type: 'seq', width: 70 },
    {
      field: 'clientAccount',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 130,
      title: '客户账号',
    },
    {
      field: 'clientName',
      minWidth: 100,
      slots: {
        default: ({ row }) =>
          h(
            Button,
            {
              size: 'small',
              type: 'link',
              onClick: () =>
                message.info(`客户「${row.clientName || '-'}」画像待实现`),
            },
            () => dash(row.clientName),
          ),
      },
      title: '客户姓名',
    },
    {
      field: 'gender',
      align: 'center',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        dictText(GENDER, cellValue),
      width: 70,
      title: '性别',
    },
    {
      field: 'age',
      align: 'center',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        cellValue && cellValue > 0 ? String(cellValue) : '-',
      width: 70,
      title: '年龄',
    },
    {
      field: 'complaintDate',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 120,
      title: '投诉日期',
    },
    {
      field: 'submitChannel',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        dictText(SUBMIT_CHANNEL, cellValue),
      minWidth: 140,
      title: '上报渠道',
    },
    {
      field: 'contractAmount',
      align: 'right',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        amountText(cellValue),
      minWidth: 130,
      title: '合同累计金额',
    },
    {
      field: 'reason',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        dictText(REASON, cellValue),
      minWidth: 140,
      title: '投诉原因',
    },
    {
      field: 'content',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 180,
      showOverflow: 'tooltip',
      title: '投诉内容',
    },
    {
      field: 'refundAmount',
      align: 'right',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        amountText(cellValue),
      minWidth: 110,
      title: '退款金额',
    },
    {
      field: 'violationStage',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        dictText(VIOLATION_STAGE, cellValue),
      minWidth: 140,
      title: '违规环节',
    },
    {
      field: 'violationCircumstance',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        dictText(VIOLATION_CIRCUMSTANCE, cellValue),
      minWidth: 200,
      showOverflow: 'tooltip',
      title: '违规情节',
    },
    {
      field: 'thirdPartyFlag',
      align: 'center',
      formatter: ({ cellValue }: { cellValue?: null | number }) =>
        dictText(THIRD_PARTY, cellValue),
      minWidth: 100,
      title: '是否三方',
    },
    {
      field: 'completedTime',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 170,
      title: '办结时间',
    },
    {
      field: 'processTime',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 170,
      title: '处理时间',
    },
    {
      field: 'progress',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        dictText(PROGRESS, cellValue),
      minWidth: 110,
      title: '处理过程',
    },
    {
      field: 'processResult',
      formatter: ({
        cellValue,
        row,
      }: {
        cellValue?: number;
        row: ComplianceComplaint;
      }) =>
        dictText(
          row.complaintCategory === 1
            ? INTERNAL_PROCESS_RESULT
            : PROCESS_RESULT,
          cellValue,
        ),
      minWidth: 120,
      title: '处理结果',
    },
    {
      field: 'remark',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 120,
      showOverflow: 'tooltip',
      title: '备注',
    },
    {
      fixed: 'right',
      slots: {
        default: ({ row }) =>
          h(Tooltip, { title: '沟通处理' }, () =>
            h(
              Button,
              {
                size: 'small',
                type: 'link',
                onClick: () =>
                  message.info(
                    `投诉「${row.clientName || '-'}」沟通处理待实现`,
                  ),
              },
              () => h(EditOutlined),
            ),
          ),
      },
      title: '操作',
      width: 120,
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
      query: async ({ page }, formValues) => {
        if (page.currentPage === 1) {
          pageTokens.value = [''];
        }
        const token = pageTokens.value[page.currentPage - 1] ?? '';
        const values = (formValues ?? {}) as Record<string, any>;
        const text = (value: unknown) =>
          typeof value === 'string' ? value.trim() : '';

        const parts: string[] = [
          text(values.clientName) &&
            `client_name:${quote(text(values.clientName))}`,
          text(values.clientAccount) &&
            `client_account:${quote(text(values.clientAccount))}`,
          text(values.orderNo) && `order_no = ${quote(text(values.orderNo))}`,
          text(values.deptName) && `dept_name:${quote(text(values.deptName))}`,
        ].filter(Boolean) as string[];

        if (typeof values.processResult === 'number') {
          parts.push(`process_result = ${values.processResult}`);
        }
        if (typeof values.submitChannel === 'number') {
          parts.push(`submit_channel = ${values.submitChannel}`);
        }
        if (values.employeeId) {
          parts.push(`employee_id = ${Number(values.employeeId)}`);
        }

        const [start, end] = Array.isArray(values.requestDateRange)
          ? (values.requestDateRange as string[])
          : [];
        if (start) parts.push(`complaint_date >= ${quote(start)}`);
        if (end) parts.push(`complaint_date <= ${quote(end)}`);

        const res = await getComplaintList({
          filter: andFilter(parts) || undefined,
          order_by: 'complaint_date desc',
          page_size: page.pageSize,
          page_token: token || undefined,
        });

        const payload = res.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.complaints, total: payload.totalSize };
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
