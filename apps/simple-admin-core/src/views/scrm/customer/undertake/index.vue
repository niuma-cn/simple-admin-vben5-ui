<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UndertakeInfo } from '#/api/scrm/undertake';

import { h } from 'vue';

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

function trim(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** 逗号串拼接：过滤空值后 join，空数组返回 undefined（不参筛选）。 */
function joinIds(values?: Array<number | string>) {
  const list = (values ?? [])
    .map((value) => String(value ?? '').trim())
    .filter(Boolean);
  return list.length > 0 ? list.join(',') : undefined;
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
        labelField: 'product_name',
        mode: 'multiple',
        placeholder: '请选择商品名称',
        resultField: 'data.items',
        valueField: 'product_id',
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

const gridOptions: VxeGridProps<UndertakeInfo> = {
  toolbarConfig: {},
  columns: [
    { fixed: 'left', title: '序号', type: 'seq', width: 60 },
    {
      field: 'pay_time',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 160,
      title: '缴费时间',
    },
    {
      field: 'product_name',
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
      field: 'order_no',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 150,
      title: '关联订单',
    },
    {
      field: 'customer_account',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 130,
      title: '客户账号',
    },
    {
      field: 'customer_name',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      title: '客户姓名',
      width: 110,
    },
    {
      field: 'customer_nickname',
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
      field: 'undertake_employee',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      title: '承接员工',
      width: 120,
    },
    {
      field: 'contact_qr',
      slots: {
        default: ({ row }) =>
          row.contact_qr
            ? h(Image, {
                height: 36,
                preview: { src: row.contact_qr },
                src: row.contact_qr,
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
  pagerConfig: { pageSize: 20 },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const {
          customerAccount,
          customerName,
          customerNickname,
          orderNo,
          payTimeRange,
          productIds,
          sales,
          status,
          undertakeEmployee,
        } = formValues as Record<string, any>;

        const [payStart, payEnd] = Array.isArray(payTimeRange)
          ? (payTimeRange as string[])
          : ['', ''];

        const res = await getUndertakeList({
          customer_account: trim(customerAccount) || undefined,
          customer_name: trim(customerName) || undefined,
          customer_nickname: trim(customerNickname) || undefined,
          limit: page.pageSize,
          order_no: trim(orderNo) || undefined,
          page: page.currentPage,
          pay_time_end: payEnd || undefined,
          pay_time_start: payStart || undefined,
          product_ids: joinIds(productIds as Array<number | string>),
          sales: trim(sales) || undefined,
          status: typeof status === 'number' ? status : undefined,
          undertake_employee: trim(undertakeEmployee) || undefined,
        });

        return {
          data: res.data?.items ?? [],
          total: res.data?.total ?? 0,
        };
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

async function handleDelete(id?: string) {
  if (!id) {
    return;
  }
  const result = await deleteUndertake(id);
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
