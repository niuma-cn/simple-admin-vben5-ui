<script lang="ts" setup>
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';
import type { TokenInfo } from '#/api/sys/model/tokenModel';

import { h, onMounted, ref } from 'vue';

import { Page, type VbenFormProps } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, Modal, Select } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getSystemList } from '#/api/sys/system';
import {
  deletePlatformToken,
  getPlatformTokenList,
} from '#/api/sys/token';
import { type ActionItem, TableAction } from '#/components/table/table-action';
import { useAuthStore } from '#/store';

import { searchFormSchemas, tableColumns } from './schemas';

defineOptions({
  name: 'TokenManagement',
});

// ---------------- 平台跨系统管理 ----------------
// 主系统管理员可在这里选择目标系统查看/管理其令牌；/platform/% 仅授予主系统超管。
// 强制下线（/token/logout）保持跨系统全下线，不在此页。

const authStore = useAuthStore();
const currentSystemId = ref<number>(authStore.currentSystemId ?? 1);
const systemOptions = ref<{ label: string; value: number }[]>([]);

onMounted(async () => {
  const resp = await getSystemList({ page: 1, pageSize: 100 });
  const list = resp.data?.data ?? [];
  systemOptions.value = list.map((s) => ({
    // 保留停用系统以便清理其角色/菜单/接口后再删除系统，仅用后缀提示不可用。
    label:
      s.status === 1
        ? (s.name ?? String(s.id))
        : `${s.name ?? String(s.id)}（已停用）`,
    value: s.id as number,
  }));
});

async function onSystemChange() {
  await gridApi.reload();
}

const showDeleteButton = ref<boolean>(false);

const gridEvents: VxeGridListeners<any> = {
  checkboxChange(e) {
    showDeleteButton.value = e.$table.getCheckboxRecords().length > 0;
  },
  checkboxAll(e) {
    showDeleteButton.value = e.$table.getCheckboxRecords().length > 0;
  },
};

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

const gridOptions: VxeGridProps<TokenInfo> = {
  checkboxConfig: {
    highlight: true,
  },
  toolbarConfig: {
    slots: {
      buttons: 'toolbar-buttons',
    },
  },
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
                icon: 'ant-design:delete-outlined',
                type: 'link',
                color: 'error',
                tooltip: $t('common.delete'),
                popConfirm: {
                  title: $t('common.deleteConfirm'),
                  placement: 'left',
                  confirm: batchDelete.bind(null, [row.id]),
                },
              },
            ] as unknown as ActionItem[],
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
        const res = await getPlatformTokenList({
          systemId: currentSystemId.value,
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
  gridEvents,
});

function handleBatchDelete() {
  Modal.confirm({
    title: $t('common.deleteConfirm'),
    async onOk() {
      const ids = gridApi.grid.getCheckboxRecords().map((item: any) => item.id);

      batchDelete(ids);
    },
  });
}

async function batchDelete(ids: any[]) {
  const result = await deletePlatformToken({
    systemId: currentSystemId.value,
    ids,
  });
  if (result.code === 0) {
    await gridApi.reload();
    showDeleteButton.value = false;
  }
}
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <Button
          v-show="showDeleteButton"
          danger
          type="primary"
          @click="handleBatchDelete"
        >
          {{ $t('common.delete') }}
        </Button>
      </template>
      <template #toolbar-tools>
        <Select
          v-model:value="currentSystemId"
          :options="systemOptions"
          :placeholder="$t('sys.system.name')"
          style="width: 180px; margin-right: 8px"
          @change="onSystemChange"
        />
      </template>
    </Grid>
  </Page>
</template>
