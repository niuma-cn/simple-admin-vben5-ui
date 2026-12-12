<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Coupon } from '#/api/order/coupon';
import type { ActionItem } from '#/components/table/table-action';

import { h, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { Icon } from '@iconify/vue';
import { Button, message, Modal, Tag } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { andFilter, quote } from '#/utils/aip';
import {
  getCouponList,
  couponId,
  invalidateCoupon,
  setCouponStatus,
} from '#/api/order/coupon';
import { TableAction } from '#/components/table/table-action';

import {
  couponStatusMap,
  couponStatusOptions,
  couponValidityMap,
  couponValidityOptions,
  formatCouponAmount,
} from './constants';
import CouponDetail from './detail.vue';
import CouponForm from './form.vue';

defineOptions({
  name: 'OrderCouponList',
});

/** 参考页默认按当前自然月筛选有效期。 */
const monthStart = dayjs().startOf('month').format('YYYY-MM-DD');
const monthEnd = dayjs().endOf('month').format('YYYY-MM-DD');

const formOptions: VbenFormProps = {
  actionButtonsReverse: true,
  actionLayout: 'inline',
  actionWrapperClass: 'coupon-actions',
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入优惠券名称' },
      fieldName: 'name',
      label: '优惠券名称',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: couponStatusOptions,
        placeholder: '请选择状态',
      },
      fieldName: 'status',
      label: '状态',
    },
    {
      component: 'RangePicker',
      componentProps: {
        allowClear: true,
        placeholder: ['开始日期', '结束日期'],
        valueFormat: 'YYYY-MM-DD',
      },
      defaultValue: [monthStart, monthEnd],
      fieldName: 'validRange',
      formItemClass: 'col-span-2',
      label: '有效期',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: couponValidityOptions,
        placeholder: '请选择有效性',
      },
      fieldName: 'validity',
      formItemClass: 'coupon-validity',
      label: '有效性',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
  wrapperClass: 'coupon-search',
};

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: CouponForm,
});

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: CouponDetail,
});

function openFormModal(row?: Coupon) {
  formModalApi.setData({
    gridApi,
    isUpdate: !!row,
    record: row ?? {},
  });
  formModalApi.open();
}

function openDetail(row: Coupon) {
  detailModalApi.setData({ record: row });
  detailModalApi.open();
}

/** 上架 / 下架。 */
async function handleToggleStatus(row: Coupon) {
  const status = row.status === 1 ? 2 : 1;
  const result = await setCouponStatus(couponId(row.name), status);
  if (result.code === 0) {
    message.success(status === 1 ? '上架成功' : '下架成功');
    await gridApi.reload();
  }
}

/** 作废优惠券（二次确认）。 */
async function handleInvalidate(row: Coupon) {
  const result = await invalidateCoupon(couponId(row.name));
  if (result.code === 0) {
    message.success('作废成功');
    await gridApi.reload();
  }
}

/** 可用事业部「查看全部」。 */
function showAllDepts(row: Coupon) {
  Modal.info({
    content: h(
      'div',
      { class: 'flex flex-wrap gap-1.5' },
      row.usableDepts.map((dept) => h(Tag, { key: dept }, () => dept)),
    ),
    okText: '关闭',
    title: `${row.couponName} · 可用事业部`,
    width: 560,
  });
}

/** 操作列沿用图标按钮样式：详情 / 编辑 / 上下架 / 作废。 */
const renderActions = ({ row }: { row: Coupon }) =>
  h(TableAction, {
    actions: [
      {
        icon: 'ant-design:eye-outlined',
        label: '',
        tooltip: '详情',
        type: 'link',
        onClick: () => openDetail(row),
      },
      {
        icon: 'clarity:note-edit-line',
        label: '',
        tooltip: '编辑',
        type: 'link',
        ifShow: () => row.status !== 3,
        onClick: () => openFormModal(row),
      },
      {
        color: row.status === 1 ? 'warning' : 'success',
        icon:
          row.status === 1
            ? 'ant-design:arrow-down-outlined'
            : 'ant-design:arrow-up-outlined',
        label: '',
        tooltip: row.status === 1 ? '下架' : '上架',
        type: 'link',
        ifShow: () => row.status !== 3,
        onClick: () => handleToggleStatus(row),
      },
      {
        color: 'error',
        icon: 'ant-design:delete-outlined',
        label: '',
        tooltip: '作废',
        type: 'link',
        ifShow: () => row.status !== 3,
        popConfirm: {
          title: `确认作废优惠券「${row.couponName}」吗？作废后不可再上下架。`,
          placement: 'left',
          confirm: () => handleInvalidate(row),
        },
      },
    ] as ActionItem[],
  });

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

const gridOptions: VxeGridProps<Coupon> = {
  align: 'left',
  columns: [
    {
      field: 'couponNo',
      minWidth: 165,
      slots: {
        default: ({ row }) =>
          h(
            'a',
            {
              class: 'text-blue-500',
              onClick: () => openDetail(row),
            },
            row.couponNo,
          ),
        header: () =>
          h('span', { class: 'inline-flex items-center gap-1.5' }, [
            '券ID',
            h(Icon, {
              class: 'text-gray-400',
              icon: 'ant-design:setting-outlined',
            }),
          ]),
      },
      title: '券ID',
    },
    {
      field: 'couponName',
      minWidth: 100,
      slots: {
        default: ({ row }) =>
          h(
            'a',
            {
              class: 'text-blue-500',
              onClick: () => openDetail(row),
            },
            row.couponName,
          ),
      },
      title: '券名称',
    },
    {
      field: 'amount',
      formatter: ({ cellValue }: { cellValue?: string }) =>
        formatCouponAmount(cellValue ?? ''),
      title: '金额',
      width: 50,
    },
    {
      field: 'validFrom',
      minWidth: 110,
      slots: {
        default: ({ row }) =>
          h('div', { class: 'leading-5' }, [
            h('div', `${row.validFrom} 至`),
            h('div', row.validTo),
          ]),
      },
      title: '有效期',
    },
    {
      field: 'usableDepts',
      minWidth: 155,
      slots: {
        default: ({ row }) =>
          h('div', { class: 'flex flex-col gap-0.5 leading-5' }, [
            h(
              'span',
              { class: 'line-clamp-1' },
              row.usableDepts.slice(0, 2).join('、') || '-',
            ),
            row.usableDepts.length > 2
              ? h('span', { class: 'text-xs text-gray-500' }, [
                  `共 ${row.usableDepts.length} 个事业部`,
                  h(
                    'a',
                    {
                      class: 'ml-1 text-blue-500',
                      onClick: () => showAllDepts(row),
                    },
                    '查看全部',
                  ),
                ])
              : null,
          ]),
      },
      title: '可用事业部',
    },
    {
      field: 'usableProducts',
      minWidth: 100,
      title: '可用商品',
    },
    {
      field: 'orderPath',
      title: '下单路径',
      width: 75,
    },
    {
      field: 'usedCount',
      formatter: ({ row }: { row: Coupon }) =>
        `${row.usedCount} / ${row.claimedCount}`,
      title: '使用/领取',
      width: 90,
    },
    {
      field: 'status',
      slots: {
        default: ({ row }) => {
          const item = couponStatusMap[row.status];
          return item ? h(Tag, { color: item.color }, () => item.label) : '';
        },
      },
      title: '状态',
      width: 65,
    },
    {
      field: 'validity',
      slots: {
        default: ({ row }) => {
          const item = couponValidityMap[row.validity];
          return item ? h(Tag, { color: item.color }, () => item.label) : '';
        },
      },
      title: '有效性',
      width: 65,
    },
    {
      field: 'updaterName',
      title: '更新人',
      width: 60,
    },
    {
      field: 'updateTime',
      minWidth: 145,
      title: '更新时间',
    },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: renderActions },
      title: '操作',
      width: 135,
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
        const parts: string[] = [];

        const name = typeof values.name === 'string' ? values.name.trim() : '';
        if (name) {
          parts.push(
            `(coupon_name:${quote(name)} OR coupon_no:${quote(name)})`,
          );
        }
        if (typeof values.status === 'number') {
          parts.push(`status = ${values.status}`);
        }
        if (typeof values.validity === 'number') {
          parts.push(`validity = ${values.validity}`);
        }

        // 有效期区间与券有效期重叠即命中：valid_from <= 查询结束 AND valid_to >= 查询开始。
        const [validFrom, validTo] = Array.isArray(values.validRange)
          ? (values.validRange as string[])
          : [];
        if (validTo) parts.push(`valid_from <= ${quote(validTo)}`);
        if (validFrom) parts.push(`valid_to >= ${quote(validFrom)}`);

        const result = await getCouponList({
          filter: andFilter(parts) || undefined,
          order_by: 'create_time desc',
          page_size: page.pageSize,
          page_token: token || undefined,
        });

        const payload = result.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.coupons, total: payload.totalSize };
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal />
    <DetailModal />
    <Grid>
      <template #toolbar-tools>
        <Button type="primary" @click="openFormModal()">新增优惠券</Button>
      </template>
    </Grid>
  </Page>
</template>

<style scoped>
/* 参考页：名称 / 状态 / 有效期 / 搜索按钮在第一行，有效性在第二行。 */
:deep(.coupon-search) {
  grid-template-columns:
    minmax(200px, 1.1fr) minmax(160px, 0.9fr) minmax(340px, 1.8fr)
    minmax(180px, 1fr) minmax(220px, 1fr);
}

:deep(.coupon-validity) {
  grid-column: 1;
  grid-row: 2;
}

:deep(.coupon-actions) {
  grid-column: 5;
  grid-row: 1;
  justify-content: flex-end;
}

@media (max-width: 1280px) {
  :deep(.coupon-search) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  :deep(.coupon-validity),
  :deep(.coupon-actions) {
    grid-column: auto;
    grid-row: auto;
  }
}
</style>
