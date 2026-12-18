<script lang="ts" setup>
import type { VxeGridProps } from '#/adapter/vxe-table';

import { h, onMounted, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, Select } from 'ant-design-vue';
import { isPlainObject } from 'remeda';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deletePlatformMenu,
  getPlatformMenuList,
} from '#/api/sys/menu';
import { getSystemList } from '#/api/sys/system';
import { type ActionItem, TableAction } from '#/components/table/table-action';
import { useAuthStore } from '#/store';

import MenuForm from './form.vue';
import { tableColumns } from './schemas';

defineOptions({
  name: 'MenuManagement',
});

// ---------------- 平台跨系统管理 ----------------
// 菜单即代码（deploy/seed.sql 为权威）：本页编辑属热修，落库后需回写 seed。
// 所属系统下拉默认当前语境系统；后端 /platform/% 仅授予主系统超管角色（seed §6.1.1）。

const authStore = useAuthStore();
// 所属系统下拉默认当前语境系统（与角色/接口/令牌页一致），避免切到子系统后仍读写系统 1。
const currentSystemId = ref<number>(authStore.currentSystemId ?? 1);
const systemOptions = ref<{ label: string; value: number }[]>([]);

onMounted(async () => {
  const resp = await getSystemList({ page: 1, pageSize: 20 });
  const list = resp.data?.data ?? [];
  systemOptions.value = list.map((s) => ({
    // 保留停用系统以便清理其菜单后再删除系统，仅用后缀提示不可用。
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

// ---------------- form -----------------

const [FormModal, formModalApi] = useVbenModal<any>({
  connectedComponent: MenuForm,
});

// ------------- table --------------------

const gridOptions: VxeGridProps = {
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
                popConfirm: {
                  title: $t('common.deleteConfirm'),
                  placement: 'left',
                  confirm: batchDelete.bind(null, [row.id]),
                },
              },
            ] as ActionItem[],
          }),
      },
    },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    enabled: false,
  },
  proxyConfig: {
    ajax: {
      query: async (_formValues) => {
        const res = await getPlatformMenuList({
          page: 1,
          pageSize: 20,
          systemId: currentSystemId.value,
        });
        return res.data;
      },
    },
  },
  treeConfig: {
    transform: true,
    parentField: 'parentId',
    rowField: 'id',
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions,
});

function openFormModal(record: any) {
  if (isPlainObject(record)) {
    formModalApi.setData({
      record,
      isUpdate: true,
      gridApi,
      systemId: currentSystemId.value,
    });
  } else {
    formModalApi.setData({
      record: null,
      isUpdate: false,
      gridApi,
      systemId: currentSystemId.value,
    });
  }
  formModalApi.open();
}

async function batchDelete(ids: any) {
  const result = await deletePlatformMenu({
    systemId: currentSystemId.value,
    ids: ids.map(Number),
  });
  if (result.code === 0) {
    await gridApi.reload();
  }
}
</script>

<template>
  <Page auto-content-height>
    <FormModal />
    <Grid>
      <template #toolbar-tools>
        <Select
          v-model:value="currentSystemId"
          :options="systemOptions"
          style="width: 180px; margin-right: 8px"
          @change="onSystemChange"
        />
        <Button type="primary" @click="openFormModal">
          {{ $t('sys.menu.addMenu') }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
