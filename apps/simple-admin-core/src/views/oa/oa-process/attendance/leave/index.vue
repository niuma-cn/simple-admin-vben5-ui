<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import type { OaLeave } from '#/api/oa/leave';

import { h, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Button,
  Descriptions,
  Drawer,
  message,
  Modal,
  Radio,
  Space,
  Tag,
} from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getLeaveList } from '#/api/oa/leave';

defineOptions({
  name: 'OaLeaveList',
});

/** 审批状态：0 草稿 / 1 审批中 / 2 已通过 / 3 已驳回 / 4 已撤销。 */
const statusMap: Record<number, { color: string; label: string }> = {
  0: { color: 'default', label: '草稿' },
  1: { color: 'blue', label: '审批中' },
  2: { color: 'green', label: '已通过' },
  3: { color: 'red', label: '已驳回' },
  4: { color: 'orange', label: '已撤销' },
};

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

/** 请假合计：分钟换算为小时，空值显示 -。 */
const formatLeaveHours = (minutes?: number) => {
  if (!minutes) {
    return '-';
  }

  return `${Math.round((minutes / 60) * 10) / 10}小时`;
};

/** 业务主题：对齐参考系统的「申请姓名 + 流程名」拼接口径。 */
const buildInstanceName = (row: OaLeave) =>
  row.applicantName ? `${row.applicantName}请假申请单` : '-';

/** 详情抽屉：仅渲染当前行数据，详情接口接入后替换为按单号拉取。 */
const detailOpen = ref(false);
const detailRow = ref<null | OaLeave>(null);

function openDetail(row: OaLeave) {
  detailRow.value = row;
  detailOpen.value = true;
}

/**
 * 催办/撤回/删除目前只有参考系统的交互形态，本地 OA 尚无对应接口，
 * 待 `/leave/urge`、`/leave/revoke`、`/leave/delete` 落地后替换为真实调用。
 */
function pendingAction(action: string, row: OaLeave) {
  message.warning(`${action}「${row.requestNo}」的接口尚未接入`);
}

function handleUrge(row: OaLeave) {
  pendingAction('催办', row);
}

function handleRevoke(row: OaLeave) {
  Modal.confirm({
    cancelText: '取消',
    content: `确认撤回申请「${row.requestNo}」吗？`,
    okText: '确认撤回',
    onOk: () => pendingAction('撤回', row),
    title: '撤回确认',
  });
}

function handleDelete(row: OaLeave) {
  Modal.confirm({
    cancelText: '取消',
    content: `确认删除申请「${row.requestNo}」吗？删除后不可恢复。`,
    okText: '确认删除',
    okType: 'danger',
    onOk: () => pendingAction('删除', row),
    title: '删除确认',
  });
}

/** 操作列：查看常显，催办/撤回仅审批中，删除仅已驳回/已撤销。 */
const renderActions = ({ row }: { row: OaLeave }) => {
  const actions = [
    h(
      Button,
      { onClick: () => openDetail(row), size: 'small', type: 'link' },
      () => '查看',
    ),
  ];

  if (row.status === 1) {
    actions.push(
      h(
        Button,
        { onClick: () => handleUrge(row), size: 'small', type: 'link' },
        () => '催办',
      ),
      h(
        Button,
        { onClick: () => handleRevoke(row), size: 'small', type: 'link' },
        () => '撤回',
      ),
    );
  }

  if (row.status === 3 || row.status === 4) {
    actions.push(
      h(
        Button,
        {
          danger: true,
          onClick: () => handleDelete(row),
          size: 'small',
          type: 'link',
        },
        () => '删除',
      ),
    );
  }

  return h(Space, { size: 0 }, () => actions);
};

const status = ref<'all' | number>('all');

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
    { field: 'createdAt', minWidth: 170, title: '申请时间' },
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
          const item = statusMap[row.status];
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
  pagerConfig: { pageSize: 20 },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const { applyTimeRange, ...rest } = formValues ?? {};
        const [startDate, endDate] = Array.isArray(applyTimeRange)
          ? applyTimeRange
          : [];

        const res = await getLeaveList({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...rest,
          ...(status.value === 'all' ? {} : { status: status.value }),
          ...(startDate ? { startTime: `${startDate} 00:00:00` } : {}),
          ...(endDate ? { endTime: `${endDate} 23:59:59` } : {}),
        });

        return res.data;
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
  gridApi.reload();
}
</script>

<template>
  <Page auto-content-height>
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
    </Grid>

    <Drawer
      v-model:open="detailOpen"
      :title="detailRow ? buildInstanceName(detailRow) : '请假详情'"
      width="560"
    >
      <Descriptions v-if="detailRow" bordered :column="1" size="small">
        <Descriptions.Item label="申请单号">
          {{ detailRow.requestNo }}
        </Descriptions.Item>
        <Descriptions.Item label="申请部门">
          {{ detailRow.deptName || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="申请人">
          {{ detailRow.applicantName || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="职务名称">
          {{ detailRow.jobTitle || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="请假类别">
          {{ detailRow.leaveType || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="请假开始时间">
          {{ detailRow.startTime || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="请假结束时间">
          {{ detailRow.endTime || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="请假合计">
          {{ formatLeaveHours(detailRow.durationMinutes) }}
        </Descriptions.Item>
        <Descriptions.Item label="请假原因">
          {{ detailRow.reason || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="审核状态">
          {{ statusMap[detailRow.status]?.label ?? '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="审批人">
          {{ detailRow.approverName || '-' }}
        </Descriptions.Item>
        <Descriptions.Item label="申请时间">
          {{ detailRow.createdAt || '-' }}
        </Descriptions.Item>
      </Descriptions>
    </Drawer>
  </Page>
</template>
