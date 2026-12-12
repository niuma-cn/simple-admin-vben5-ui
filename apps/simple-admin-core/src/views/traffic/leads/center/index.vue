<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { TrafficLead } from '#/api/traffic/lead';

import { h, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Avatar,
  Descriptions,
  DescriptionsItem,
  Drawer,
  Tag,
} from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getLeadList } from '#/api/traffic/lead';
import { andFilter, quote, toRfc3339 } from '#/utils/aip';

defineOptions({
  name: 'TrafficLeadCenter',
});

const defaultEnd = dayjs().endOf('month').format('YYYY-MM-DD HH:mm:ss');
const defaultStart = dayjs().startOf('month').format('YYYY-MM-DD HH:mm:ss');

/** 状态类字段的标签色，对齐参考页面：正常/已添加=绿，删除/拦截/流失=红，跟进类=橙，开口=蓝。 */
function tagColor(value: string) {
  if (/正常|已添加|已通过|已成交/.test(value)) return 'green';
  if (/删除|拦截|流失/.test(value)) return 'red';
  if (/待跟进|跟进中|观察期|待添加/.test(value)) return 'orange';
  if (value === '已开口') return 'blue';
  return 'default';
}

function tag(value: string) {
  return value ? h(Tag, { color: tagColor(value) }, () => value) : '';
}

/** UnionID 脱敏，规则与参考页面一致：保留首尾，中间四位打码。 */
function maskUnionId(value: string) {
  if (!value || value.includes('*') || value.length < 8) return value;
  const head = Math.floor((value.length - 4) / 2);
  return `${value.slice(0, head)}****${value.slice(head + 4)}`;
}

/** 手机号 / UnionID：两者都存在时以 " / " 连接（手机号已在接口层脱敏）。 */
function phoneOrUnionId(row: TrafficLead) {
  return [row.mobileMasked, maskUnionId(row.unionId)]
    .filter(Boolean)
    .join(' / ');
}

const detailOpen = ref(false);
const detailRow = ref<null | TrafficLead>(null);

function openDetail(row: TrafficLead) {
  detailRow.value = row;
  detailOpen.value = true;
}

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'RangePicker',
      componentProps: {
        showTime: true,
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
      },
      defaultValue: [defaultStart, defaultEnd] as [string, string],
      fieldName: 'dateRange',
      label: '日期',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入事业部' },
      fieldName: 'businessUnit',
      label: '事业部',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入平台' },
      fieldName: 'platform',
      label: '平台',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入媒体账号' },
      fieldName: 'account',
      label: '媒体账号',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入广告页' },
      fieldName: 'adPage',
      label: '广告页',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入线索阶段' },
      fieldName: 'stage',
      label: '线索阶段',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入线索质量' },
      fieldName: 'quality',
      label: '线索质量',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入加粉状态' },
      fieldName: 'followStatus',
      label: '加粉状态',
    },
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '昵称 / 手机号 / UnionID',
      },
      fieldName: 'keyword',
      label: '线索信息',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入主播老师' },
      fieldName: 'teacher',
      label: '主播老师',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入触发方式' },
      fieldName: 'touchMethod',
      label: '触发方式',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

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
      `(lead_no:${quote(keyword)} OR name:${quote(keyword)} OR mobile:${quote(keyword)} OR union_id:${quote(keyword)})`,
    );
  }

  const contains = (field: string, key: string) => {
    const value = text(values[key]);
    if (value) parts.push(`${field}:${quote(value)}`);
  };
  contains('business_unit', 'businessUnit');
  contains('platform', 'platform');
  contains('account', 'account');
  contains('ad_page', 'adPage');
  contains('stage', 'stage');
  contains('quality', 'quality');
  contains('follow_status', 'followStatus');
  contains('teacher', 'teacher');
  contains('touch_method', 'touchMethod');

  const [start, end] = Array.isArray(values.dateRange)
    ? (values.dateRange as string[])
    : [];
  if (start) parts.push(`create_time >= ${quote(toRfc3339(start))}`);
  if (end) parts.push(`create_time <= ${quote(toRfc3339(end, true))}`);

  return andFilter(parts);
}

const gridOptions: VxeGridProps<TrafficLead> = {
  columns: [
    { title: '序号', type: 'seq', width: 60 },
    {
      field: 'avatar',
      title: '客户头像',
      width: 90,
      align: 'center',
      slots: {
        default: ({ row }) =>
          h(Avatar, { size: 36, src: row.avatar }, () => row.name?.[0] ?? ''),
      },
    },
    { field: 'leadName', title: '学员昵称', minWidth: 110 },
    {
      field: 'mobileMasked',
      title: '手机号 / UnionID',
      minWidth: 210,
      slots: {
        default: ({ row }) => phoneOrUnionId(row),
      },
    },
    { field: 'wecom', title: '添加企微', minWidth: 135 },
    {
      field: 'followStatus',
      title: '加粉状态',
      minWidth: 105,
      align: 'center',
      slots: { default: ({ row }) => tag(row.followStatus) },
    },
    {
      field: 'stage',
      title: '线索阶段',
      minWidth: 105,
      align: 'center',
      slots: {
        default: ({ row }) => (row.quality === '已拦截' ? '' : tag(row.stage)),
      },
    },
    {
      field: 'quality',
      title: '线索质量',
      minWidth: 105,
      align: 'center',
      slots: { default: ({ row }) => tag(row.quality) },
    },
    {
      field: 'blockReason',
      title: '拦截原因',
      minWidth: 120,
      slots: {
        default: ({ row }) => (row.quality === '已拦截' ? row.blockReason : ''),
      },
    },
    { field: 'addedAt', title: '添加时间', minWidth: 155 },
    { field: 'platform', title: '平台', minWidth: 90 },
    { field: 'account', title: '媒体账号', minWidth: 145 },
    { field: 'adPage', title: '广告页', minWidth: 140 },
    { field: 'touchMethod', title: '触发方式', minWidth: 110 },
    { field: 'receiveMethod', title: '接线方式', minWidth: 120 },
    { field: 'updatedBy', title: '更新人', minWidth: 110 },
    { field: 'updatedAt', title: '更新时间', minWidth: 180 },
    { field: 'id', title: '编号', minWidth: 120, align: 'center' },
    {
      field: 'action',
      title: '操作',
      width: 88,
      align: 'center',
      fixed: 'right',
      slots: {
        default: ({ row }) =>
          h('a', { onClick: () => openDetail(row) }, '详情'),
      },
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

        const res = await getLeadList({
          filter:
            buildFilter((formValues ?? {}) as Record<string, any>) || undefined,
          order_by: 'create_time desc',
          page_size: page.pageSize,
          page_token: token || undefined,
        });

        const payload = res.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.leads, total: payload.totalSize };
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
    <Drawer v-model:open="detailOpen" title="线索详情" width="560">
      <Descriptions v-if="detailRow" :column="1" bordered size="small">
        <DescriptionsItem label="学员昵称">
          {{ detailRow.name }}
        </DescriptionsItem>
        <DescriptionsItem label="手机号 / UnionID">
          {{ phoneOrUnionId(detailRow) }}
        </DescriptionsItem>
        <DescriptionsItem label="平台">
          {{ detailRow.platform }}
        </DescriptionsItem>
        <DescriptionsItem label="媒体账号">
          {{ detailRow.account }}
        </DescriptionsItem>
        <DescriptionsItem label="广告页">
          {{ detailRow.adPage }}
        </DescriptionsItem>
        <DescriptionsItem label="添加企微">
          {{ detailRow.wecom }}
        </DescriptionsItem>
        <DescriptionsItem label="加粉状态">
          {{ detailRow.followStatus }}
        </DescriptionsItem>
        <DescriptionsItem label="线索阶段">
          {{ detailRow.stage }}
        </DescriptionsItem>
        <DescriptionsItem label="线索质量">
          {{ detailRow.quality }}
        </DescriptionsItem>
        <DescriptionsItem label="拦截原因">
          {{ detailRow.blockReason }}
        </DescriptionsItem>
        <DescriptionsItem label="触发方式">
          {{ detailRow.touchMethod }}
        </DescriptionsItem>
        <DescriptionsItem label="接线方式">
          {{ detailRow.receiveMethod }}
        </DescriptionsItem>
        <DescriptionsItem label="添加时间">
          {{ detailRow.addedAt }}
        </DescriptionsItem>
        <DescriptionsItem label="更新时间">
          {{ detailRow.updatedAt }}
        </DescriptionsItem>
      </Descriptions>
    </Drawer>
  </Page>
</template>
