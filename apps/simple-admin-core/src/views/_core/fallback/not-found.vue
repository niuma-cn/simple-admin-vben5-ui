<script lang="ts" setup>
import { Fallback } from '@vben/common-ui';
import { $t } from '@vben/locales';

defineOptions({ name: 'Fallback404Demo' });
</script>

<template>
  <Fallback status="404" :description="$t('sys.system.notFoundHint')" />
</template>
