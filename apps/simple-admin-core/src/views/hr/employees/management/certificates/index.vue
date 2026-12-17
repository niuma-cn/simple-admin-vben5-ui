<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Certificate } from '#/api/hr/certificate';
import type { ActionItem } from '#/components/table/table-action';

import { h } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { Button, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getCertificateList } from '#/api/hr/certificate';
import { TableAction } from '#/components/table/table-action';

import {
  certificateDeptOptions,
  certificateStatusMap,
  certificateStatusOptions,
} from './constants';
import CertificateDetail from './detail.vue';
import CertificateForm from './form.vue';

defineOptions({
  name: 'HrCertificateList',
});

const formOptions: VbenFormProps = {
  actionLayout: 'inline',
  actionWrapperClass: 'certificate-actions',
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入姓名' },
      fieldName: 'name',
      label: '姓名',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入员工账号关键字' },
      fieldName: 'userAccount',
      label: '员工账号',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: certificateDeptOptions,
        placeholder: '请选择部门',
      },
      fieldName: 'deptName',
      label: '部门',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入证书编号' },
      fieldName: 'certificateNo',
      label: '证书编号',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: certificateStatusOptions,
        placeholder: '请选择状态',
      },
      fieldName: 'status',
      formItemClass: 'certificate-status',
      label: '状态',
    },
  ],
  showCollapseButton: true,
  submitButtonOptions: { content: '查询' },
  submitOnEnter: true,
  wrapperClass: 'certificate-search',
};

const [FormModal, formModalApi] = useVbenModal<any>({
  connectedComponent: CertificateForm,
});

const [DetailModal, detailModalApi] = useVbenModal<any>({
  connectedComponent: CertificateDetail,
});

function openFormModal(row?: Certificate) {
  formModalApi.setData({
    gridApi,
    isUpdate: !!row,
    record: row ?? {},
  });
  formModalApi.open();
}

function openDetail(row: Certificate) {
  detailModalApi.setData({ record: row });
  detailModalApi.open();
}

/** 操作列按图 3 使用图标按钮：编辑 / 查看。 */
const renderActions = ({ row }: { row: Certificate }) =>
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
        tooltip: '查看',
        type: 'link',
        onClick: () => openDetail(row),
      },
    ] as ActionItem[],
  });

/** 表单筛选 → 扁平查询参数。 */
function buildQuery(values: Record<string, any>) {
  const text = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';

  return {
    name: text(values.name) || undefined,
    userAccount: text(values.userAccount) || undefined,
    deptName: text(values.deptName) || undefined,
    certificateNo: text(values.certificateNo) || undefined,
    status: typeof values.status === 'number' ? values.status : undefined,
  };
}

const gridOptions: VxeGridProps<Certificate> = {
  align: 'left',
  columns: [
    { fixed: 'left', title: '序号', type: 'seq', width: 60 },
    {
      field: 'employeeName',
      fixed: 'left',
      minWidth: 100,
      sortable: true,
      title: '姓名',
    },
    { field: 'employeeNo', minWidth: 110, sortable: true, title: '工号' },
    { field: 'deptName', minWidth: 130, sortable: true, title: '部门' },
    { field: 'positionName', minWidth: 130, sortable: true, title: '岗位' },
    {
      field: 'certificateNo',
      minWidth: 190,
      sortable: true,
      title: '证书编号',
    },
    {
      field: 'certificateType',
      minWidth: 130,
      sortable: true,
      title: '证书类型',
    },
    {
      field: 'passedSubjects',
      minWidth: 120,
      sortable: true,
      title: '考过科目',
    },
    {
      field: 'status',
      slots: {
        default: ({ row }) => {
          const item = certificateStatusMap[row.status];
          return item ? h(Tag, { color: item.color }, () => item.label) : '';
        },
      },
      title: '状态',
      width: 80,
    },
    {
      field: 'acquiredDate',
      minWidth: 110,
      sortable: true,
      title: '取得日期',
    },
    {
      field: 'transferDate',
      minWidth: 150,
      sortable: true,
      title: '转入投资公司日期',
    },
    { field: 'updaterName', minWidth: 100, sortable: true, title: '更新人' },
    {
      field: 'updateTime',
      minWidth: 165,
      sortable: true,
      title: '更新时间',
    },
    { field: 'code', minWidth: 80, title: '编号' },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: renderActions },
      title: '操作',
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
    sort: true,
    ajax: {
      query: async ({ page, sort }, formValues) => {
        const result = await getCertificateList({
          ...buildQuery((formValues ?? {}) as Record<string, any>),
          page: page.currentPage,
          pageSize: page.pageSize,
          sortField: sort?.field || 'updateTime',
          sortOrder: sort?.field ? (sort.order === 'asc' ? 'asc' : 'desc') : 'desc',
        });

        return { data: result.data.data, total: result.data.total };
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
    <Grid>
      <template #toolbar-tools>
        <Button type="primary" @click="openFormModal()">新增证书</Button>
      </template>
    </Grid>
  </Page>
</template>

<style scoped>
/* 参考页：姓名/员工账号/部门/证书编号+按钮在第一行，状态在第二行。 */
:deep(.certificate-search) {
  grid-template-columns:
    minmax(190px, 1.2fr) minmax(200px, 1.2fr) minmax(180px, 1fr)
    minmax(200px, 1.2fr) minmax(220px, 1fr);
}

:deep(.certificate-status) {
  grid-column: 1;
  grid-row: 2;
}

:deep(.certificate-actions) {
  grid-column: 5;
  grid-row: 1;
  justify-content: flex-end;
}

@media (max-width: 1280px) {
  :deep(.certificate-search) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  :deep(.certificate-status),
  :deep(.certificate-actions) {
    grid-column: auto;
    grid-row: auto;
  }
}
</style>
