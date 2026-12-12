<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UndertakeInfo } from '#/api/scrm/undertake';

import { h, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, Image, message } from 'ant-design-vue';
import { isPlainObject } from 'remeda';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteUndertake,
  getUndertakeList,
  getUndertakeProducts,
} from '#/api/scrm/undertake';
import { getUserList } from '#/api/sys/user';
import { andFilter, orEquals, quote, toRfc3339 } from '#/utils/aip';
import type { ActionItem } from '#/components/table/table-action';
import { TableAction } from '#/components/table/table-action';

import UndertakeForm from './form.vue';

defineOptions({
  name: 'ScrmUndertake',
});

/** 客户状态选项，对齐参考页面（1 待承接 / 2 已承接 / 3 已失效）。 */
const statusOptions = [
  { label: '待承接', value: 1 },
  { label: '已承接', value: 2 },
  { label: '已失效', value: 3 },
];

/** 空字符串/空值统一显示 "-"，与参考系统列表一致。 */
function dash(value?: null | number | string) {
  if (value === undefined || value === null) {
    return '-';
  }
  const text = String(value).trim();
  return text === '' ? '-' : text;
}

function statusText(row: UndertakeInfo) {
  return statusOptions.find((item) => item.value === row.status)?.label || '-';
}

function statusClass(row: UndertakeInfo) {
  if (row.status === 1) {
    return 'text-green-600';
  }
  if (row.status === 2) {
    return 'text-blue-600';
  }
  if (row.status === 3) {
    return 'text-red-500';
  }
  return '';
}

// ---------------- form -----------------

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: UndertakeForm,
});

// ------------- table --------------------

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入客户账号' },
      fieldName: 'customerAccount',
      label: '客户账号',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入客户姓名' },
      fieldName: 'customerName',
      label: '客户名称',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入客户昵称' },
      fieldName: 'customerNickname',
      label: '客户昵称',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getUndertakeProducts,
        filterable: true,
        labelField: 'productName',
        mode: 'multiple',
        placeholder: '请选择商品名称',
        resultField: 'data.products',
        valueField: 'productId',
      },
      fieldName: 'productIds',
      label: '商品名称',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: statusOptions,
        placeholder: '请选择状态',
      },
      fieldName: 'status',
      label: '客户状态',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入订单号' },
      fieldName: 'orderNo',
      label: '订单号',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getUserList,
        filterable: true,
        labelField: 'nickname',
        params: { page: 1, pageSize: 200 },
        placeholder: '请选择销售',
        resultField: 'data.data',
        valueField: 'nickname',
      },
      fieldName: 'sales',
      label: '销售',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getUserList,
        filterable: true,
        labelField: 'nickname',
        params: { page: 1, pageSize: 200 },
        placeholder: '请选择承接员工',
        resultField: 'data.data',
        valueField: 'nickname',
      },
      fieldName: 'undertakeEmployee',
      label: '承接员工',
    },
    {
      component: 'RangePicker',
      componentProps: { showTime: true, valueFormat: 'YYYY-MM-DD HH:mm:ss' },
      fieldName: 'payTimeRange',
      label: '缴费时间',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

/** 包含匹配片段；空值返回空串。 */
function contains(field: string, value: unknown) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text ? `${field}:${quote(text)}` : '';
}

/** 表单筛选 → AIP-160 filter 表达式。 */
function buildFilter(values: Record<string, any>) {
  const parts: string[] = [
    contains('customer_account', values.customerAccount),
    contains('customer_name', values.customerName),
    contains('customer_nickname', values.customerNickname),
    contains('order_no', values.orderNo),
    contains('sales', values.sales),
    contains('undertake_employee', values.undertakeEmployee),
    orEquals('product_id', (values.productIds ?? []).map(Number)),
  ];

  if (typeof values.status === 'number') {
    parts.push(`status = ${values.status}`);
  }

  const [payStart, payEnd] = Array.isArray(values.payTimeRange)
    ? (values.payTimeRange as string[])
    : [];
  if (payStart) parts.push(`pay_time >= ${quote(toRfc3339(payStart))}`);
  if (payEnd) parts.push(`pay_time <= ${quote(toRfc3339(payEnd))}`);

  return andFilter(parts);
}

const gridOptions: VxeGridProps<UndertakeInfo> = {
  toolbarConfig: {},
  columns: [
    { fixed: 'left', title: '序号', type: 'seq', width: 60 },
    {
      field: 'payTime',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 160,
      title: '缴费时间',
    },
    {
      field: 'productName',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 150,
      title: '缴费商品',
    },
    {
      field: 'teacher',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      title: '关联老师',
      width: 110,
    },
    {
      field: 'orderNo',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 150,
      title: '关联订单',
    },
    {
      field: 'customerAccount',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 130,
      title: '客户账号',
    },
    {
      field: 'customerName',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      title: '客户姓名',
      width: 110,
    },
    {
      field: 'customerNickname',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 120,
      title: '客户昵称',
    },
    {
      field: 'sales',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      title: '销售',
      width: 110,
    },
    {
      field: 'undertakeEmployee',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      title: '承接员工',
      width: 120,
    },
    {
      field: 'contactQr',
      slots: {
        default: ({ row }) =>
          row.contactQr
            ? h(Image, {
                height: 36,
                preview: { src: row.contactQr },
                src: row.contactQr,
                width: 36,
              })
            : h('span', {}, '-'),
      },
      title: '联系方式',
      width: 110,
    },
    {
      field: 'remark',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 120,
      title: '备注',
    },
    {
      field: 'status',
      slots: {
        default: ({ row }) =>
          h('span', { class: statusClass(row) }, statusText(row)),
      },
      title: '状态',
      width: 100,
    },
    {
      fixed: 'right',
      field: 'action',
      slots: {
        default: ({ row }) =>
          h(TableAction, {
            actions: [
              {
                label: '',
                type: 'link',
                size: 'small',
                tooltip: $t('common.edit'),
                icon: 'clarity:note-edit-line',
                onClick: openFormModal.bind(null, row),
              },
              {
                icon: 'ant-design:delete-outlined',
                type: 'link',
                color: 'error',
                tooltip: $t('common.delete'),
                popConfirm: {
                  title: $t('common.deleteConfirm'),
                  placement: 'left',
                  confirm: handleDelete.bind(null, row.id),
                },
              },
            ] as ActionItem[],
          }),
      },
      title: $t('common.action'),
      width: 110,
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

        const res = await getUndertakeList({
          filter:
            buildFilter((formValues ?? {}) as Record<string, any>) || undefined,
          order_by: 'pay_time desc',
          page_size: page.pageSize,
          page_token: token || undefined,
        });

        const payload = res.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.undertakes, total: payload.totalSize };
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

function openFormModal(record?: UndertakeInfo) {
  if (isPlainObject(record)) {
    formModalApi.setData({
      record,
      isUpdate: true,
      gridApi,
    });
  } else {
    formModalApi.setData({
      record: null,
      isUpdate: false,
      gridApi,
    });
  }
  formModalApi.open();
}

async function handleDelete(id?: number | string) {
  if (id === undefined || id === null || id === '') {
    return;
  }
  const result = await deleteUndertake(String(id));
  if (result.code === 0) {
    message.success(result.msg);
    await gridApi.reload();
  }
}
</script>

<template>
  <Page auto-content-height>
    <FormModal />
    <Grid>
      <template #toolbar-tools>
        <Button type="primary" @click="openFormModal()">新增承接</Button>
      </template>
    </Grid>
  </Page>
</template>
