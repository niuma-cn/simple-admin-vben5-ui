<script lang="ts" setup>
/**
 * 用户系统授权页（多系统方案 P6-c，菜单 32：/system/userSystem）。
 * 选用户 → 回显可进系统 → 覆盖式勾选保存（空 = 清空全部授权，
 * 被移除系统的语境判定立即拒绝，无需踢下线）。
 */
import type { SystemInfo } from '#/api/sys/model/systemModel';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import {
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  message,
  Select,
  Spin,
} from 'ant-design-vue';

import {
  createOrUpdateUserSystems,
  getUserSystems,
} from '#/api/sys/authority';
import { getUserList } from '#/api/sys/user';
import { getSystemList } from '#/api/sys/system';

defineOptions({
  name: 'SystemUserSystem',
});

interface UserOption {
  label: string;
  value: number;
}

const userOptions = ref<UserOption[]>([]);
const searchingUser = ref(false);
const selectedUserId = ref<number>();

const allSystems = ref<SystemInfo[]>([]);
const loadingSystems = ref(false);
const checkedSystemIds = ref<number[]>([]);
const saving = ref(false);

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
      value: Number(u.id),
    }));
  } finally {
    searchingUser.value = false;
  }
}

async function loadSystems() {
  loadingSystems.value = true;
  try {
    const res = await getSystemList({ page: 1, pageSize: 1000 });
    allSystems.value = res.data?.data ?? [];
  } finally {
    loadingSystems.value = false;
  }
}

async function handleUserChange(userId: number) {
  checkedSystemIds.value = [];
  const res = await getUserSystems({ id: userId });
  checkedSystemIds.value = (res.data?.systemIds ?? []).map((v) => Number(v));
}

async function handleSave() {
  if (!selectedUserId.value) {
    message.warning($t('sys.system.selectUser'));
    return;
  }
  saving.value = true;
  try {
    const res = await createOrUpdateUserSystems({
      id: selectedUserId.value,
      systemIds: checkedSystemIds.value,
    });
    if (res.code === 0) {
      message.success($t('sys.system.saved'));
      checkedSystemIds.value = (res.data?.systemIds ?? []).map((v) =>
        Number(v),
      );
    }
  } finally {
    saving.value = false;
  }
}

// 首屏拉一次全量系统列表（系统量小）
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
            @change="(v) => { selectedUserId = Number(v); handleUserChange(Number(v)); }"
          />
        </div>

        <Spin :spinning="loadingSystems">
          <div class="mb-1 text-sm">{{ $t('sys.system.systemIds') }}</div>
          <CheckboxGroup v-model:value="checkedSystemIds" class="flex flex-col">
            <Checkbox v-for="s in allSystems" :key="s.id" :value="s.id">
              {{ s.name }}（{{ s.code }}）
            </Checkbox>
          </CheckboxGroup>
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
