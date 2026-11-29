<script lang="ts" setup>
/**
 * 顶栏系统切换器（多系统方案 P6-a）：
 * 可进系统多于一个时显示；选择后调 /user/switch_system 换签并刷新菜单/权限。
 * 单系统（或旧后端未返回 systems）时整块隐藏，UI 与旧版一致。
 */
import { computed } from 'vue';

import { useAuthStore } from '#/store';

import { Dropdown, Menu, MenuItem, Spin } from 'ant-design-vue';
import { $t } from '@vben/locales';

defineOptions({ name: 'SystemSwitcher' });

const authStore = useAuthStore();

const visible = computed(() => (authStore.systemList?.length ?? 0) > 1);
const currentName = computed(
  () =>
    authStore.systemList?.find((s) => s.id === authStore.currentSystemId)
      ?.name ?? $t('sys.system.unknown'),
);

async function handleSelect({ key }: { key: string | number }) {
  const id = Number(key);
  if (!id || id === authStore.currentSystemId) {
    return;
  }
  try {
    await authStore.switchSystem(id);
  } catch {
    // 错误提示由请求层统一处理（100106 等）
  }
}
</script>

<template>
  <div v-if="visible" class="mr-1 flex items-center">
    <Dropdown>
      <span class="flex cursor-pointer items-center gap-1 px-2 text-sm">
        <svg
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
        <span class="hidden lg:inline">{{ currentName }}</span>
        <Spin v-if="authStore.switching" class="ml-1" size="small" />
      </span>
      <template #overlay>
        <Menu @click="handleSelect">
          <MenuItem
            v-for="s in authStore.systemList"
            :key="s.id"
            :disabled="s.id === authStore.currentSystemId"
          >
            <span :class="{ 'opacity-60': s.id === authStore.currentSystemId }">
              {{ s.name }}（{{ s.code }}）
            </span>
          </MenuItem>
        </Menu>
      </template>
    </Dropdown>
  </div>
</template>
