<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import type { OaLeave } from '#/api/oa/leave';

import { h } from 'vue';

import { Page } from '@vben/common-ui';

import { Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { z } from '#/adapter/form';
import { getLeaveList } from '#/api/oa/leave';

defineOptions({
  name: 'OaLeaveList',
});

/** 审批状态：0 草稿 / 1 审批中 / 2 已通过 / 3 已驳回 / 4 已撤回。 */
const statusMap: Record<number, { color: string; label: string }> = {
  0: { color: 'default', label: '草稿' },
  1: { color: 'blue', label: '审批中' },
  2: { color: 'green', label: '已通过' },
  3: { color: 'red', label: '已驳回' },
  4: { color: 'orange', label: '已撤回' },
};

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '单号/申请人' },
      fieldName: 'keyword',
      label: '关键词',
      rules: z.string().max(50).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '年假/事假/病假' },
      fieldName: 'leaveType',
      label: '请假类型',
      rules: z.string().max(32).optional(),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: '草稿', value: 0 },
          { label: '审批中', value: 1 },
          { label: '已通过', value: 2 },
          { label: '已驳回', value: 3 },
          { label: '已撤回', value: 4 },
        ],
      },
      fieldName: 'status',
      label: '审批状态',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

const gridOptions: VxeGridProps<OaLeave> = {
  columns: [
    { field: 'requestNo', minWidth: 140, title: '申请单号' },
    { field: 'applicantName', minWidth: 100, title: '申请人' },
    { field: 'leaveType', minWidth: 100, title: '请假类型' },
    { field: 'startTime', minWidth: 170, title: '开始时间' },
    { field: 'endTime', minWidth: 170, title: '结束时间' },
    {
      field: 'durationMinutes',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        cellValue ? `${cellValue} 分钟` : '',
      width: 110,
      title: '时长',
    },
    {
      field: 'status',
      width: 100,
      title: '审批状态',
      slots: {
        default: ({ row }) => {
          const status = statusMap[row.status];
          return status
            ? h(Tag, { color: status.color }, () => status.label)
            : '';
        },
      },
    },
    { field: 'approverName', minWidth: 100, title: '审批人' },
    { field: 'createdAt', minWidth: 170, title: '创建时间' },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: { pageSize: 20 },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const res = await getLeaveList({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });

        return res.data;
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
