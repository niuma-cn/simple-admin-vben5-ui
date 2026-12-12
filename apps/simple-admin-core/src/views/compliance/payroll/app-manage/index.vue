<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { PayrollApp } from '#/api/compliance/payrollApp';
import type { ActionItem } from '#/components/table/table-action';

import { h, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { PlusOutlined } from '@ant-design/icons-vue';
import { Icon } from '@iconify/vue';
import { Button, message, Modal, Switch } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getPayrollAppList,
  payrollAppId,
  resetPayrollAppSecret,
  setPayrollAppEnabled,
} from '#/api/compliance/payrollApp';
import { andFilter, quote } from '#/utils/aip';
import { TableAction } from '#/components/table/table-action';

import {
  authGranularityOptions,
  departmentOptions,
  formatAppId,
  statusOptions,
} from './data';
import AppDetail from './detail.vue';
import AppForm from './form.vue';

defineOptions({
  name: 'PayrollAppManage',
});

const formOptions: VbenFormProps = {
  actionButtonsReverse: true,
  actionLayout: 'inline',
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '名称或 AppID' },
      fieldName: 'name',
      label: '应用名称',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: departmentOptions,
        placeholder: '请选择',
      },
      fieldName: 'deptName',
      label: '归属部门',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: authGranularityOptions,
        placeholder: '请选择',
      },
      fieldName: 'authGranularity',
      label: '认证粒度',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: statusOptions,
        placeholder: '请选择',
      },
      fieldName: 'enabled',
      label: '状态',
    },
  ],
  showCollapseButton: false,
  submitOnEnter: true,
  wrapperClass: 'app-manage-search',
};

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: AppForm,
});

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: AppDetail,
});

function openFormModal(row?: PayrollApp) {
  formModalApi.setData({
    gridApi,
    isUpdate: !!row,
    record: row ?? {},
  });
  formModalApi.open();
}

function openDetail(row: PayrollApp) {
  detailModalApi.setData({ record: row });
  detailModalApi.open();
}

/** 已对接的应用在列表内直接切换启停，状态列以开关呈现。 */
async function handleStatusChange(row: PayrollApp, checked: boolean) {
  try {
    const result = await setPayrollAppEnabled(payrollAppId(row.name), checked);
    if (result.code === 0) {
      message.success(checked ? '应用已启用' : '应用已停用');
    }
  } finally {
    // 失败时重新拉取，让开关回到服务端状态。
    await gridApi.reload();
  }
}

/** 复制完整 APPID，列表只展示截断值。 */
function handleCopyAppId(appId: string) {
  navigator.clipboard
    .writeText(appId)
    .then(() => message.success('APPID 已复制'))
    .catch(() => message.error('复制失败，请手动复制'));
}

/** 重置密钥：确认后原密钥立即失效，新密钥只展示一次。 */
async function handleResetSecret(row: PayrollApp) {
  const result = await resetPayrollAppSecret(payrollAppId(row.name));
  if (result.code !== 0) {
    return;
  }

  Modal.success({
    content: `新密钥：${result.data.appSecret}（请立即保存，关闭后不再展示）`,
    okText: '我知道了',
    title: `应用「${row.appName}」密钥已重置`,
  });
}

/** 操作列沿用参考系统的图标按钮样式：查看 / 编辑 / 重置密钥。 */
const renderActions = ({ row }: { row: PayrollApp }) =>
  h(TableAction, {
    actions: [
      {
        icon: 'ant-design:eye-outlined',
        label: '',
        tooltip: '查看',
        type: 'link',
        onClick: () => openDetail(row),
      },
      {
        icon: 'clarity:note-edit-line',
        label: '',
        tooltip: '编辑',
        type: 'link',
        onClick: () => openFormModal(row),
      },
      {
        color: 'error',
        icon: 'ep:refresh-left',
        label: '',
        tooltip: '重置密钥',
        type: 'link',
        popConfirm: {
          title: `确认重置「${row.appName}」的密钥吗？重置后原密钥将立即失效。`,
          placement: 'left',
          confirm: () => handleResetSecret(row),
        },
      },
    ] as ActionItem[],
  });

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

const gridOptions: VxeGridProps<PayrollApp> = {
  align: 'left',
  columns: [
    {
      field: 'appName',
      minWidth: 140,
      slots: {
        header: () =>
          h('span', { class: 'inline-flex items-center gap-1.5' }, [
            '应用名称',
            h(Icon, {
              class: 'text-gray-400',
              icon: 'ant-design:setting-outlined',
            }),
          ]),
      },
      title: '应用名称',
    },
    {
      field: 'appId',
      minWidth: 170,
      slots: {
        default: ({ row }) =>
          h('div', { class: 'flex min-w-0 items-center gap-2' }, [
            h(
              'span',
              { class: 'truncate', title: row.appId },
              formatAppId(row.appId),
            ),
            h(Icon, {
              class: 'shrink-0 cursor-pointer text-blue-500',
              icon: 'ant-design:copy-outlined',
              onClick: () => handleCopyAppId(row.appId),
            }),
          ]),
      },
      title: 'APPID',
    },
    {
      field: 'deptName',
      minWidth: 110,
      title: '归属部门',
    },
    {
      field: 'authGranularity',
      minWidth: 100,
      title: '认证粒度',
    },
    {
      field: 'enabled',
      slots: {
        default: ({ row }) =>
          h(Switch, {
            checked: row.enabled,
            onChange: (checked: boolean | number | string) =>
              handleStatusChange(row, Boolean(checked)),
          }),
      },
      title: '状态',
      width: 70,
    },
    {
      field: 'contactName',
      minWidth: 80,
      title: '对接人',
    },
    {
      field: 'callbackUrl',
      minWidth: 140,
      title: '全局回调地址',
    },
    {
      field: 'createTime',
      minWidth: 150,
      sortable: true,
      title: '创建时间',
    },
    {
      field: 'action',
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
        if (page.currentPage === 1) {
          pageTokens.value = [''];
        }
        const token = pageTokens.value[page.currentPage - 1] ?? '';
        const values = (formValues ?? {}) as Record<string, any>;

        const parts: string[] = [];
        const keyword =
          typeof values.name === 'string' ? values.name.trim() : '';
        if (keyword) {
          parts.push(
            `(app_name:${quote(keyword)} OR app_id:${quote(keyword)})`,
          );
        }
        if (typeof values.deptName === 'string' && values.deptName) {
          parts.push(`dept_name = ${quote(values.deptName)}`);
        }
        if (
          typeof values.authGranularity === 'string' &&
          values.authGranularity
        ) {
          parts.push(`auth_granularity = ${quote(values.authGranularity)}`);
        }
        if (typeof values.enabled === 'boolean') {
          parts.push(`enabled = ${values.enabled}`);
        }

        const result = await getPayrollAppList({
          filter: andFilter(parts) || undefined,
          order_by: `create_time ${sort?.order === 'asc' ? 'asc' : 'desc'}`,
          page_size: page.pageSize,
          page_token: token || undefined,
        });

        const payload = result.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.payrollApps, total: payload.totalSize };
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
        <Button type="primary" @click="openFormModal()">
          <template #icon>
            <PlusOutlined />
          </template>
          新建应用
        </Button>
      </template>
    </Grid>
  </Page>
</template>

<style scoped>
/* 参考页把四个筛选项与搜索/重置放在同一行，5 列等分承载。 */
:deep(.app-manage-search) {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

@media (max-width: 1280px) {
  :deep(.app-manage-search) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
