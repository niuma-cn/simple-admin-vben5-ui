<script lang="ts" setup>
/**
 * 用户系统授权页（多系统方案 P0，集中代管）。
 * 选用户 → 回显可进系统与各系统角色 → 覆盖式保存。
 * 未勾选的系统视为移除准入；勾选但未选角色表示可进入但无权限。
 */
import type { SystemInfo } from '#/api/sys/model/systemModel';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import {
  Button,
  Card,
  Checkbox,
  message,
  Select,
  Spin,
} from 'ant-design-vue';

import {
  createOrUpdateUserSystemRoles,
  getUserSystemRoles,
} from '#/api/sys/authority';
import { getPlatformRoleList } from '#/api/sys/role';
import { getSystemList } from '#/api/sys/system';
import { getUserList } from '#/api/sys/user';

defineOptions({
  name: 'SystemUserSystem',
});

interface UserOption {
  label: string;
  value: string;
}

interface RoleOption {
  label: string;
  value: number;
}

const userOptions = ref<UserOption[]>([]);
const searchingUser = ref(false);
const selectedUserId = ref<string>();

const allSystems = ref<SystemInfo[]>([]);
const loadingSystems = ref(false);
const checkedSystemIds = ref<number[]>([]);
const rolesBySystem = ref<Record<number, RoleOption[]>>({});
const selectedRoles = ref<Record<number, number[]>>({});
const saving = ref(false);
const userSystemRoleVersion = ref(0);

async function handleUserSearch(keyword: string) {
  searchingUser.value = true;
  try {
    const res = await getUserList({
      page: 1,
      pageSize: 50,
      username: keyword,
    } as any);
    userOptions.value = (res.data?.data ?? []).map((u: any) => ({
      label: `${u.nickname || u.username}（${u.username}）`,
      // 用户主键是雪花 ID（超出 JS 安全整数范围），必须保持字符串。
      value: String(u.id),
    }));
  } finally {
    searchingUser.value = false;
  }
}

async function loadRoles(systemId: number) {
  if (rolesBySystem.value[systemId]) {
    return;
  }
  const res = await getPlatformRoleList({
    systemId,
    page: 1,
    pageSize: 1000,
  });
  rolesBySystem.value[systemId] = (res.data?.data ?? []).map((r: any) => ({
    label: `${r.name}（${r.code}）`,
    value: Number(r.id),
  }));
}

async function loadSystems() {
  loadingSystems.value = true;
  try {
    const res = await getSystemList({ page: 1, pageSize: 1000 });
    allSystems.value = res.data?.data ?? [];
    await Promise.all(
      allSystems.value.map((s) => loadRoles(Number(s.id))),
    );
  } finally {
    loadingSystems.value = false;
  }
}

async function handleUserChange(userId: string) {
  checkedSystemIds.value = [];
  selectedRoles.value = {};
  const res = await getUserSystemRoles({ id: userId });
  userSystemRoleVersion.value = res.data?.version ?? 0;
  const grants = res.data?.grants ?? [];
  checkedSystemIds.value = grants.map((g) => Number(g.systemId));
  for (const g of grants) {
    selectedRoles.value[Number(g.systemId)] = (g.roleIds ?? []).map((v) =>
      Number(v),
    );
  }
}

async function toggleSystem(systemId: number, checked: boolean) {
  if (checked) {
    if (!checkedSystemIds.value.includes(systemId)) {
      checkedSystemIds.value.push(systemId);
    }
    await loadRoles(systemId);
  } else {
    checkedSystemIds.value = checkedSystemIds.value.filter(
      (id) => id !== systemId,
    );
    delete selectedRoles.value[systemId];
  }
}

async function handleSave() {
  if (!selectedUserId.value) {
    message.warning($t('sys.system.selectUser'));
    return;
  }
  saving.value = true;
  try {
    const grants = checkedSystemIds.value.map((systemId) => ({
      systemId,
      roleIds: selectedRoles.value[systemId] ?? [],
    }));
    const res = await createOrUpdateUserSystemRoles({
      id: selectedUserId.value,
      grants,
      version: userSystemRoleVersion.value,
    });
    if (res.code === 0) {
      message.success($t('sys.system.saved'));
      userSystemRoleVersion.value = res.data?.version ?? userSystemRoleVersion.value;
      const result = res.data?.grants ?? [];
      checkedSystemIds.value = result.map((g) => Number(g.systemId));
      selectedRoles.value = {};
      for (const g of result) {
        selectedRoles.value[Number(g.systemId)] = (g.roleIds ?? []).map((v) =>
          Number(v),
        );
      }
    }
  } finally {
    saving.value = false;
  }
}

// 首屏拉一次全量系统与各系统角色（系统量小）
loadSystems();
</script>

<template>
  <Page auto-content-height>
    <Card :title="$t('sys.system.userSystemTitle')">
      <div class="flex flex-col gap-4">
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.system.selectUser') }}</div>
          <Select
            show-search
            :filter-option="false"
            :options="userOptions"
            :placeholder="$t('sys.system.placeholderUser')"
            :loading="searchingUser"
            class="max-w-md"
            @search="handleUserSearch"
            @change="(v) => { selectedUserId = String(v); handleUserChange(String(v)); }"
          />
        </div>

        <Spin :spinning="loadingSystems">
          <div class="mb-2 text-sm">{{ $t('sys.system.systemIds') }}</div>
          <div class="flex flex-col gap-2">
            <div
              v-for="s in allSystems"
              :key="s.id"
              class="flex items-center gap-3"
            >
              <Checkbox
                :checked="checkedSystemIds.includes(Number(s.id))"
                @change="
                  (e) =>
                    toggleSystem(
                      Number(s.id),
                      (e.target as HTMLInputElement).checked,
                    )
                "
              >
                {{ s.name }}（{{ s.code }}）{{ s.status === 1 ? '' : '（已停用）' }}
              </Checkbox>
              <Select
                mode="multiple"
                class="min-w-64 max-w-lg flex-1"
                :options="rolesBySystem[Number(s.id)] ?? []"
                :placeholder="$t('sys.system.selectRole')"
                :disabled="!checkedSystemIds.includes(Number(s.id))"
                :value="selectedRoles[Number(s.id)] ?? []"
                @change="
                  (v) => (selectedRoles[Number(s.id)] = (v as number[]) ?? [])
                "
              />
            </div>
          </div>
        </Spin>

        <div>
          <Button
            type="primary"
            :loading="saving"
            :disabled="!selectedUserId"
            @click="handleSave"
          >
            {{ $t('common.saveText') }}
          </Button>
        </div>
      </div>
    </Card>
  </Page>
</template>
