<script lang="ts" setup>
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { SystemInfo } from '#/api/sys/model/systemModel';

import { h } from 'vue';

import { Page, useVbenModal, type VbenFormProps } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';
import { isPlainObject } from 'remeda';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteSystem, getSystemList } from '#/api/sys/system';
import { type ActionItem, TableAction } from '#/components/table/table-action';

import SystemForm from './form.vue';
import { searchFormSchemas, tableColumns } from './schemas';

defineOptions({
  name: 'SystemManagement',
});

// ---------------- form -----------------

const [FormModal, formModalApi] = useVbenModal<any>({
  connectedComponent: SystemForm,
});

const formOptions: VbenFormProps = {
  // 默认展开
  collapsed: false,
  schema: [...(searchFormSchemas.schema as any)],
  // 控制表单是否显示折叠按钮
  showCollapseButton: true,
  // 按下回车时是否提交表单
  submitOnEnter: false,
};

// ------------- table --------------------
// 系统无批量删除接口（后端单条 BaseIDReq），故不启用 checkbox 批删。

const gridOptions: VxeGridProps<SystemInfo> = {
  columns: [
    ...(tableColumns.columns as any),
    {
      title: $t('common.action'),
      fixed: 'right',
      field: 'action',
      slots: {
        default: ({ row }) =>
          h(TableAction, {
            actions: [
              {
                type: 'link',
                size: 'small',
                icon: 'clarity:note-edit-line',
                tooltip: $t('common.edit'),
                onClick: openFormModal.bind(null, row),
              },
              {
                icon: 'ant-design:delete-outlined',
                type: 'link',
                color: 'error',
                tooltip: $t('common.delete'),
                ifShow: () => row.id !== 1,
                popConfirm: {
                  title: $t('sys.system.deleteConfirm'),
                  placement: 'left',
                  confirm: deleteRow.bind(null, row.id as number),
                },
              },
            ] as ActionItem[],
          }),
      },
    },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const res = await getSystemList({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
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

function openFormModal(record: any) {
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

async function deleteRow(id: number) {
  const result = await deleteSystem({ ids: [id] });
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
        <Button type="primary" @click="openFormModal">
          {{ $t('sys.system.create') }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
