<script lang="ts" setup>
import type { DataNode } from 'ant-design-vue/es/vc-tree/interface';

import type { CoreAccessModule } from '#/api/sys/authority';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message, Tree } from 'ant-design-vue';

import {
  getAccessTree,
  getRoleAccessCodes,
  updateRoleAccessCodes,
} from '#/api/sys/authority';

defineOptions({
  name: 'ApiAuthorityModal',
});

const treeApiData = ref<DataNode[]>([]);
const checkedKeys = ref<{
  checked: (number | string)[];
  halfChecked: (number | string)[];
}>({ checked: [], halfChecked: [] });
const expandedKeys = ref<(number | string)[]>([]);
const roleId = ref<number>();
const leafCodes = ref<Set<string>>(new Set());

const [Modal, modalApi] = useVbenModal<{ roleId: number }>({
  fullscreenButton: false,
  onCancel() {
    modalApi.close();
  },
  onConfirm: async () => {
    if (roleId.value === undefined) return;
    const rawChecked = Array.isArray(checkedKeys.value)
      ? checkedKeys.value
      : checkedKeys.value?.checked ?? [];
    const accessCodes = rawChecked.filter(
      (key): key is string =>
        typeof key === 'string' && leafCodes.value.has(key),
    );
    const result = await updateRoleAccessCodes(roleId.value, accessCodes);
    if (result.code === 0) {
      message.success($t('common.successful'));
      modalApi.close();
    } else {
      message.error(result.msg || '保存失败');
    }
  },
  onOpenChange(isOpen: boolean) {
    roleId.value = isOpen ? modalApi.getData()?.roleId : undefined;
    if (roleId.value !== undefined) {
      getApiData(roleId.value);
    }
  },
  title: $t('sys.authority.apiAuthority'),
});

/** 把 Core 接口权限树转换为 Ant Design Tree 数据 */
function buildAccessTree(modules: CoreAccessModule[], currentCodes: string[]) {
  const nodes: DataNode[] = [];
  const expanded: (number | string)[] = [];
  const codes = new Set<string>();

  modules.forEach((module, moduleIndex) => {
    const moduleKey = `module:${module.code || module.id || moduleIndex}`;
    expanded.push(moduleKey);
    const groups = (module.children ?? []).map((group, groupIndex) => {
      const groupKey = `group:${moduleKey}:${group.code || group.id || groupIndex}`;
      expanded.push(groupKey);
      const apis: DataNode[] = (group.children ?? []).map((api, apiIndex) => {
        const code = api.code || '';
        if (code) codes.add(code);
        const key = code || `api:${api.id ?? apiIndex}`;
        return {
          key,
          title: api.name || code || key,
          isLeaf: true,
        };
      });
      return {
        key: groupKey,
        title: group.name || group.code || groupKey,
        disableCheckbox: true,
        selectable: false,
        children: apis,
      };
    });
    nodes.push({
      key: moduleKey,
      title: module.name || module.code || moduleKey,
      disableCheckbox: true,
      selectable: false,
      children: groups,
    });
  });

  const unknownCodes = currentCodes.filter((code) => !codes.has(code));
  if (unknownCodes.length > 0) {
    const unknownKey = 'group:existing';
    expanded.push(unknownKey);
    nodes.push({
      key: unknownKey,
      title: '其他权限',
      disableCheckbox: true,
      selectable: false,
      children: unknownCodes.map((code) => {
        codes.add(code);
        return { key: code, title: code, isLeaf: true };
      }),
    });
  }

  return { codes, expanded, nodes };
}

/** 加载接口权限树和当前角色的权限码 */
async function getApiData(id: number) {
  try {
    const [modules, currentCodes] = await Promise.all([
      getAccessTree(),
      getRoleAccessCodes(id),
    ]);
    const { codes, expanded, nodes } = buildAccessTree(modules, currentCodes);
    leafCodes.value = codes;
    treeApiData.value = nodes;
    expandedKeys.value = expanded;
    checkedKeys.value = {
      checked: currentCodes.filter((code) => codes.has(code)),
      halfChecked: [],
    };
  } catch {
    // 请求失败时保留空树
  }
}

defineExpose(modalApi);
</script>
<template>
  <Modal>
    <Tree
      v-model:checked-keys="checkedKeys"
      v-model:expanded-keys="expandedKeys"
      :tree-data="treeApiData"
      check-strictly
      checkable
      default-expand-all
    />
  </Modal>
</template>
