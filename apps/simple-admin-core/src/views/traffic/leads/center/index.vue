<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import type { TrafficLead } from '#/api/traffic/lead';

import { h } from 'vue';

import { Page } from '@vben/common-ui';

import { Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { z } from '#/adapter/form';
import { getLeadList } from '#/api/traffic/lead';

defineOptions({
  name: 'TrafficLeadCenter',
});

/** 线索状态：1 新线索 / 2 跟进中 / 3 已转化 / 4 无效。 */
const statusMap: Record<number, { color: string; label: string }> = {
  1: { color: 'blue', label: '新线索' },
  2: { color: 'orange', label: '跟进中' },
  3: { color: 'green', label: '已转化' },
  4: { color: 'default', label: '无效' },
};

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '姓名/手机号/线索号' },
      fieldName: 'keyword',
      label: '关键词',
      rules: z.string().max(50).optional(),
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '抖音/百度/转介绍' },
      fieldName: 'sourceChannel',
      label: '来源渠道',
      rules: z.string().max(32).optional(),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: '新线索', value: 1 },
          { label: '跟进中', value: 2 },
          { label: '已转化', value: 3 },
          { label: '无效', value: 4 },
        ],
      },
      fieldName: 'status',
      label: '线索状态',
    },
    {
      component: 'InputNumber',
      componentProps: { allowClear: true, min: 0 },
      fieldName: 'ownerUserId',
      label: '跟进人 ID',
      rules: z.number().min(0).optional(),
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

const gridOptions: VxeGridProps<TrafficLead> = {
  columns: [
    { field: 'leadNo', minWidth: 140, title: '线索号' },
    { field: 'name', minWidth: 100, title: '姓名' },
    { field: 'mobile', minWidth: 130, title: '手机号' },
    { field: 'sourceChannel', minWidth: 110, title: '来源渠道' },
    { field: 'campaignId', minWidth: 110, title: '投放计划' },
    {
      field: 'status',
      width: 100,
      title: '线索状态',
      slots: {
        default: ({ row }) => {
          const status = statusMap[row.status];
          return status
            ? h(Tag, { color: status.color }, () => status.label)
            : '';
        },
      },
    },
    { field: 'ownerName', minWidth: 100, title: '跟进人' },
    { field: 'receivedAt', minWidth: 170, title: '接收时间' },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: { pageSize: 20 },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const res = await getLeadList({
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
