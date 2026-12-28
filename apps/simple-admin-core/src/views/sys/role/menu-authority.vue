<script lang="ts" setup>
import type { DataNode } from 'ant-design-vue/es/vc-tree/interface';

import type { CoreTenantMenu } from '#/api/sys/authority';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message, Tree } from 'ant-design-vue';

import {
  getRoleMenuIds,
  getTenantApps,
  getTenantMenuTree,
  getTenantModules,
  updateRoleMenuIds,
} from '#/api/sys/authority';

defineOptions({
  name: 'MenuAuthorityModal',
});

const treeMenuData = ref<DataNode[]>([]);
const checkedKeys = ref<{ checked: (number | string)[]; halfChecked: (number | string)[] }>({
  checked: [],
  halfChecked: [],
});
const expandedKeys = ref<(number | string)[]>([]);
const roleId = ref<number>();
const moduleGroups = ref<
  { appCode: string; menuIds: Set<number>; moduleCode: string }[]
>([]);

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
    const selected = new Set(
      rawChecked.filter((key): key is number => typeof key === 'number'),
    );

    for (const group of moduleGroups.value) {
      const menuIDs = Array.from(group.menuIds).filter((id) =>
        selected.has(id),
      );
      const result = await updateRoleMenuIds({
        id: roleId.value,
        appCode: group.appCode,
        moduleCode: group.moduleCode,
        menuIDs,
      });
      if (result.code !== 0) {
        message.error(result.msg || '保存失败');
        return;
      }
    }
    message.success($t('common.successful'));
    modalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    roleId.value = isOpen ? modalApi.getData()?.roleId : undefined;
    if (roleId.value !== undefined) {
      getMenuData(roleId.value);
    }
  },
  title: $t('sys.authority.menuAuthority'),
});

/** 把 Core 菜单树转换为 Ant Design Tree 数据 */
function toMenuNodes(menus: CoreTenantMenu[]): DataNode[] {
  return menus.map((menu) => ({
    key: menu.id,
    title: menu.name || menu.path || String(menu.id),
    children:
      menu.children && menu.children.length > 0
        ? toMenuNodes(menu.children)
        : undefined,
  }));
}

/** 收集菜单树中的所有菜单 ID */
function collectMenuIds(menus: CoreTenantMenu[], ids: Set<number>) {
  for (const menu of menus) {
    ids.add(menu.id);
    if (menu.children && menu.children.length > 0) {
      collectMenuIds(menu.children, ids);
    }
  }
}

/** 加载所有应用模块的菜单和当前角色权限 */
async function getMenuData(id: number) {
  try {
    treeMenuData.value = [];
    moduleGroups.value = [];
    const tree: DataNode[] = [];
    const groups: { appCode: string; menuIds: Set<number>; moduleCode: string }[] = [];
    const checked: number[] = [];
    const expanded: (number | string)[] = [];

    const apps = await getTenantApps();
    for (const app of apps) {
      const modules = await getTenantModules(app.code);
      for (const module of modules) {
        const menus = await getTenantMenuTree(app.code, module.code);
        const menuIds = new Set<number>();
        collectMenuIds(menus, menuIds);
        groups.push({
          appCode: app.code,
          moduleCode: module.code,
          menuIds,
        });

        const moduleKey = `module:${app.code}:${module.code}`;
        tree.push({
          key: moduleKey,
          title: `${app.name || app.code} / ${module.name || module.code}`,
          disableCheckbox: true,
          selectable: false,
          children: toMenuNodes(menus),
        });
        expanded.push(moduleKey, ...Array.from(menuIds));

        const currentIds = await getRoleMenuIds({
          id,
          appCode: app.code,
          moduleCode: module.code,
        });
        checked.push(...currentIds);
      }
    }

    moduleGroups.value = groups;
    treeMenuData.value = tree;
    checkedKeys.value = { checked, halfChecked: [] };
    expandedKeys.value = expanded;
  } catch {
    // 请求失败时保留空树，避免弹窗异常
  }
}

defineExpose(modalApi);
</script>
<template>
  <Modal>
    <Tree
      v-model:checked-keys="checkedKeys"
      v-model:expanded-keys="expandedKeys"
      :tree-data="treeMenuData"
      check-strictly
      checkable
      default-expand-all
    />
  </Modal>
</template>
