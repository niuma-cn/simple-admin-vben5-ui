<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Mcn } from '#/api/traffic/mcn';
import type { ActionItem } from '#/components/table/table-action';

import { h } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { PlusOutlined } from '@ant-design/icons-vue';
import { Button, message, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { cancelMcn, getMcnList } from '#/api/traffic/mcn';
import { TableAction } from '#/components/table/table-action';

import {
  businessUnitOptions,
  formatYuan,
  mcnStatusMap,
  mcnStatusOptions,
  mcnTypeColor,
} from './constants';
import McnDetail from './detail.vue';
import McnForm from './form.vue';

defineOptions({
  name: 'TrafficMcnList',
});

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '搜索MCN名称' },
      fieldName: 'name',
      label: 'MCN名称',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: mcnStatusOptions,
        placeholder: '请选择',
      },
      fieldName: 'status',
      label: '状态',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: businessUnitOptions,
        placeholder: '请选择',
      },
      fieldName: 'businessUnit',
      label: '部门',
    },
  ],
  showCollapseButton: false,
  submitButtonOptions: { content: '查询' },
  submitOnEnter: true,
};

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: McnForm,
});

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: McnDetail,
});

function openFormModal(row?: Mcn) {
  formModalApi.setData({
    gridApi,
    isUpdate: !!row,
    record: row ?? {},
  });
  formModalApi.open();
}

function openDetail(row: Mcn) {
  detailModalApi.setData({ record: row });
  detailModalApi.open();
}

/** 取消合作：二次确认后状态置为已取消。 */
async function handleCancel(row: Mcn) {
  const result = await cancelMcn(String(row.id));
  if (result.code === 0) {
    message.success('已取消合作');
    await gridApi.reload();
  }
}

/** 操作列按图 2 使用图标按钮：编辑 / 详情 / 取消合作。 */
const renderActions = ({ row }: { row: Mcn }) =>
  h(TableAction, {
    actions: [
      {
        icon: 'clarity:note-edit-line',
        label: '',
        tooltip: '编辑',
        type: 'link',
        onClick: () => openFormModal(row),
      },
      {
        icon: 'ant-design:eye-outlined',
        label: '',
        tooltip: '详情',
        type: 'link',
        onClick: () => openDetail(row),
      },
      {
        color: 'error',
        icon: 'ep:refresh-left',
        label: '',
        tooltip: '取消合作',
        type: 'link',
        ifShow: () => row.cooperationStatus === 1,
        popConfirm: {
          title: `确认取消与「${row.name}」的合作吗？`,
          placement: 'left',
          confirm: () => handleCancel(row),
        },
      },
    ] as ActionItem[],
  });

const gridOptions: VxeGridProps<Mcn> = {
  align: 'left',
  columns: [
    { title: '序号', type: 'seq', width: 55 },
    {
      field: 'mcnType',
      minWidth: 90,
      slots: {
        default: ({ row }) =>
          h(
            Tag,
            { color: mcnTypeColor[row.mcnType] ?? 'default' },
            () => row.mcnType,
          ),
      },
      sortable: true,
      title: 'MCN类型',
    },
    {
      field: 'mediaAccount',
      minWidth: 90,
      slots: {
        default: ({ row }) =>
          h(
            'a',
            { class: 'text-blue-500', onClick: () => openDetail(row) },
            row.mediaAccount || '0',
          ),
      },
      sortable: true,
      title: '媒体账号',
    },
    {
      field: 'businessUnit',
      minWidth: 120,
      sortable: true,
      title: '所属事业部',
    },
    {
      field: 'cooperationStatus',
      slots: {
        default: ({ row }) => {
          const item = mcnStatusMap[row.cooperationStatus];
          return item ? h(Tag, { color: item.color }, () => item.label) : '';
        },
      },
      sortable: true,
      title: '合作状态',
      width: 100,
    },
    {
      field: 'monthlyValidLeads',
      sortable: true,
      title: '本月有效线索',
      width: 110,
    },
    {
      field: 'efficiencyRate',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        `${cellValue ?? 0}%`,
      sortable: true,
      title: '有效率',
      width: 85,
    },
    {
      field: 'dealAmount',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        formatYuan(cellValue),
      sortable: true,
      title: '成交金额',
      width: 105,
    },
    {
      field: 'settlementAmount',
      formatter: ({ cellValue }: { cellValue?: number }) =>
        formatYuan(cellValue),
      sortable: true,
      title: '结算金额',
      width: 105,
    },
    { field: 'updaterName', sortable: true, title: '更新人', width: 85 },
    {
      field: 'updateTime',
      minWidth: 160,
      sortable: true,
      title: '更新时间',
    },
    { field: 'code', sortable: true, title: '编号', width: 70 },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: renderActions },
      title: '操作',
      width: 125,
    },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: { pageSize: 20 },
  proxyConfig: {
    sort: true,
    ajax: {
      query: async ({ page, sort }, formValues) => {
        const values = (formValues ?? {}) as Record<string, any>;
        let sortOrder: 'asc' | 'desc' | undefined;
        if (sort?.order) {
          sortOrder = sort.order === 'asc' ? 'asc' : 'desc';
        }

        const result = await getMcnList({
          businessUnit:
            typeof values.businessUnit === 'string'
              ? values.businessUnit
              : undefined,
          name: typeof values.name === 'string' ? values.name.trim() : undefined,
          page: page.currentPage,
          pageSize: page.pageSize,
          sortField: sort?.field || undefined,
          sortOrder,
          status:
            typeof values.status === 'number' ? values.status : undefined,
        });

        return result.data;
      },
    },
  },
  sortConfig: { remote: true, trigger: 'cell' },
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
    <div class="mcn-grid-wrap">
      <Grid>
        <template #toolbar-tools>
        <Button type="primary" @click="openFormModal()">
          <template #icon>
            <PlusOutlined />
          </template>
          新增 MCN
        </Button>
        </template>
      </Grid>
    </div>
  </Page>
</template>

<style scoped>
.mcn-grid-wrap {
  height: calc(100% - 48px);
}

.mcn-grid-wrap :deep(.vxe-grid) {
  height: 100%;
}
</style>
