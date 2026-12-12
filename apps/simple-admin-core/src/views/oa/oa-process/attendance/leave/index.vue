<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { OaLeave } from '#/api/oa/leave';
import type { ActionItem } from '#/components/table/table-action';

import { h, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { Button, message, Radio, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { quote, toRfc3339 } from '#/utils/aip';
import { deleteLeave, getLeaveList, leaveId } from '#/api/oa/leave';
import { TableAction } from '#/components/table/table-action';

import { formatLeaveHours, leaveStatusMap } from './constants';
import LeaveDetail from './detail.vue';
import LeaveForm from './form.vue';

defineOptions({
  name: 'OaLeaveList',
});

/** 状态切换与参考页面保持一致：全部 / 审批中 / 已通过 / 已驳回 / 已撤销。 */
const statusTabs = [
  { label: '全部', value: 'all' },
  { label: '审批中', value: 1 },
  { label: '已通过', value: 2 },
  { label: '已驳回', value: 3 },
  { label: '已撤销', value: 4 },
];

/** 请假类别选项，与参考页面（oa-app 请假申请）保持一致。 */
const leaveCategoryOptions = [
  '事假',
  '病假',
  '补休',
  '婚假',
  '丧假',
  '产假',
  '小产假',
  '哺乳假',
  '陪产假',
  '其他',
].map((label) => ({ label, value: label }));

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: leaveCategoryOptions,
        placeholder: '请选择请假类别',
      },
      fieldName: 'leaveType',
      label: '请假类别',
    },
    {
      component: 'RangePicker',
      componentProps: {
        allowClear: true,
        placeholder: ['开始日期', '结束日期'],
        valueFormat: 'YYYY-MM-DD',
      },
      fieldName: 'applyTimeRange',
      label: '申请时间',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

/** 业务主题：对齐参考系统的「申请姓名 + 流程名」拼接口径。 */
const buildInstanceName = (row: OaLeave) =>
  row.applicantName ? `${row.applicantName}请假申请单` : '-';

/** 新增/编辑表单弹窗；查看使用独立的详情弹窗（Descriptions 只读展示）。 */
const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: LeaveForm,
});

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: LeaveDetail,
});

function openFormModal(row?: OaLeave) {
  formModalApi.setData({
    gridApi,
    isUpdate: !!row,
    record: row ?? {},
  });
  formModalApi.open();
}

function openDetail(row: OaLeave) {
  detailModalApi.setData({ record: row });
  detailModalApi.open();
}

/** 删除即软删撤回；已通过的单据由服务端拒绝，这里只对可操作状态展示入口。 */
async function handleRevoke(row: OaLeave) {
  const result = await deleteLeave(leaveId(row.name));
  if (result.code === 0) {
    message.success(result.msg);
    await gridApi.reload();
  }
}

/** 草稿 / 审批中 / 已驳回允许编辑与撤回；已通过的单据只读。 */
const canOperate = (row: OaLeave) =>
  row.status === 0 || row.status === 1 || row.status === 3;

/** 操作列：图标按钮与 /system/user 页面保持一致的样式与位置。 */
const renderActions = ({ row }: { row: OaLeave }) =>
  h(TableAction, {
    actions: [
      {
        label: '',
        type: 'link',
        size: 'small',
        tooltip: '查看',
        icon: 'ant-design:eye-outlined',
        onClick: () => openDetail(row),
      },
      {
        label: '',
        type: 'link',
        size: 'small',
        tooltip: '编辑',
        icon: 'clarity:note-edit-line',
        ifShow: () => canOperate(row),
        onClick: () => openFormModal(row),
      },
      {
        icon: 'ep:refresh-left',
        type: 'link',
        color: 'error',
        tooltip: '撤回',
        ifShow: () => canOperate(row),
        popConfirm: {
          title: `确认撤回申请「${row.requestNo}」吗？撤回后记录将从列表移除。`,
          placement: 'left',
          confirm: () => handleRevoke(row),
        },
      },
    ] as ActionItem[],
  });

const status = ref<'all' | number>('all');

/**
 * 游标分页：pageTokens[n] 是第 n+1 页的 page_token。
 * AIP-158 的 token 不透明，只能顺序翻页，因此分页器只保留上一页/下一页。
 */
const pageTokens = ref<string[]>([]);

/** 表单筛选 → AIP-160 filter 表达式。 */
function buildFilter(values: Record<string, any>) {
  const parts: string[] = [];
  const [startDate, endDate] = Array.isArray(values.applyTimeRange)
    ? values.applyTimeRange
    : [];

  if (values.leaveType) {
    parts.push(`leave_type = ${quote(values.leaveType)}`);
  }
  if (status.value !== 'all') {
    parts.push(`status = ${status.value}`);
  }
  if (startDate) {
    parts.push(`create_time >= ${quote(toRfc3339(startDate, false))}`);
  }
  if (endDate) {
    parts.push(`create_time <= ${quote(toRfc3339(endDate, true))}`);
  }

  return parts.join(' AND ');
}

const gridOptions: VxeGridProps<OaLeave> = {
  columns: [
    { fixed: 'left', title: '序号', type: 'seq', width: 80 },
    {
      field: 'instanceName',
      fixed: 'left',
      formatter: ({ row }: { row: OaLeave }) => buildInstanceName(row),
      minWidth: 200,
      title: '业务主题',
    },
    { field: 'createTime', minWidth: 170, title: '申请时间' },
    { field: 'requestNo', minWidth: 200, title: '申请单号' },
    { field: 'deptName', minWidth: 120, title: '申请部门' },
    { field: 'applicantName', minWidth: 100, title: '申请人' },
    { field: 'jobTitle', minWidth: 120, title: '职务名称' },
    { field: 'leaveType', minWidth: 100, title: '请假类别' },
    { field: 'startTime', minWidth: 160, title: '请假开始时间' },
    { field: 'endTime', minWidth: 160, title: '请假结束时间' },
    {
      field: 'durationMinutes',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        formatLeaveHours(cellValue),
      minWidth: 100,
      title: '请假合计',
    },
    { field: 'reason', minWidth: 160, title: '请假原因' },
    {
      field: 'status',
      fixed: 'right',
      slots: {
        default: ({ row }) => {
          const item = leaveStatusMap[row.status];
          return item ? h(Tag, { color: item.color }, () => item.label) : '';
        },
      },
      title: '审核状态',
      width: 120,
    },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: renderActions },
      title: '操作',
      width: 160,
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

        const res = await getLeaveList({
          filter: buildFilter(formValues ?? {}) || undefined,
          order_by: 'create_time desc',
          page_size: page.pageSize,
          page_token: token || undefined,
        });

        const payload = res.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.leaves, total: payload.totalSize };
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

/** 切换状态页签后回到第一页重新查询。 */
function handleStatusChange() {
  pageTokens.value = [];
  gridApi.reload();
}
</script>

<template>
  <Page auto-content-height>
    <FormModal />
    <DetailModal />
    <Grid>
      <template #toolbar-actions>
        <Radio.Group
          v-model:value="status"
          button-style="solid"
          option-type="button"
          :options="statusTabs"
          @change="handleStatusChange"
        />
      </template>
      <template #toolbar-tools>
        <Button type="primary" @click="openFormModal()">新增请假</Button>
      </template>
    </Grid>
  </Page>
</template>
