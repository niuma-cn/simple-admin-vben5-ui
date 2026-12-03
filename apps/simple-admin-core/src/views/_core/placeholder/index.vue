<script lang="ts" setup>
import { useRoute } from 'vue-router';

import { Page } from '@vben/common-ui';

defineOptions({ name: 'PlaceholderPage' });

const route = useRoute();
</script>

<template>
  <Page auto-content-height>
    <div class="flex h-full flex-col items-center justify-center gap-2">
      <h2 class="text-lg font-medium">
        {{ route.meta?.title ?? '页面建设中' }}
      </h2>
      <p class="text-sm text-gray-500">该页面尚在建设中</p>
    </div>
  </Page>
</template>
