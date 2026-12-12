<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Mcn } from '#/api/traffic/mcn';
import type { ActionItem } from '#/components/table/table-action';

import { h, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { PlusOutlined } from '@ant-design/icons-vue';
import { Button, message, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { cancelMcn, getMcnList, mcnId } from '#/api/traffic/mcn';
import { andFilter, quote } from '#/utils/aip';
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
  const result = await cancelMcn(mcnId(row.name));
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
          title: `确认取消与「${row.mcnName}」的合作吗？`,
          placement: 'left',
          confirm: () => handleCancel(row),
        },
      },
    ] as ActionItem[],
  });

/** 排序字段 → AIP order_by 字段路径。 */
const SORT_FIELDS: Record<string, string> = {
  businessUnit: 'business_unit',
  code: 'code',
  cooperationStatus: 'cooperation_status',
  dealAmount: 'deal_amount',
  efficiencyRate: 'efficiency_rate',
  mcnName: 'mcn_name',
  mcnType: 'mcn_type',
  mediaAccount: 'media_account',
  monthlyValidLeads: 'monthly_valid_leads',
  settlementAmount: 'settlement_amount',
  updateTime: 'update_time',
  updaterName: 'updater_name',
};

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

/** 表单筛选 → AIP-160 filter 表达式。 */
function buildFilter(values: Record<string, any>) {
  const text = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';
  const parts: string[] = [];

  const name = text(values.name);
  if (name) parts.push(`mcn_name:${quote(name)}`);
  if (typeof values.status === 'number') {
    parts.push(`cooperation_status = ${values.status}`);
  }
  const businessUnit = text(values.businessUnit);
  if (businessUnit) parts.push(`business_unit = ${quote(businessUnit)}`);

  return andFilter(parts);
}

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
  pagerConfig: {
    layouts: ['PrevPage', 'NextPage', 'Total'],
    pageSize: 20,
  },
  proxyConfig: {
    sort: true,
    ajax: {
      query: async ({ page, sort }, formValues) => {
        if (page.currentPage === 1) {
          pageTokens.value = [''];
        }
        const token = pageTokens.value[page.currentPage - 1] ?? '';
        const orderField = sort?.field
          ? (SORT_FIELDS[sort.field] ?? 'update_time')
          : 'update_time';

        const result = await getMcnList({
          filter:
            buildFilter((formValues ?? {}) as Record<string, any>) || undefined,
          order_by: `${orderField} ${sort?.order === 'asc' ? 'asc' : 'desc'}`,
          page_size: page.pageSize,
          page_token: token || undefined,
        });

        const payload = result.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.mcns, total: payload.totalSize };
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
