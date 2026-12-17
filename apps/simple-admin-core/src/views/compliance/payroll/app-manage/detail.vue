<script lang="ts" setup>
import type { PayrollApp } from '#/api/compliance/payrollApp';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, Tag } from 'ant-design-vue';

defineOptions({
  name: 'PayrollAppDetail',
});

const record = ref<PayrollApp>();

const [Modal, modalApi] = useVbenModal<any>({
  confirmText: '关闭',
  fullscreenButton: false,
  showCancelButton: false,
  onConfirm() {
    modalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    const data = (modalApi.getData() ?? {}) as { record?: PayrollApp };
    record.value = isOpen ? data.record : undefined;
    modalApi.setState({ title: '应用详情' });
  },
});

defineExpose(modalApi);
</script>

<template>
  <Modal>
    <Descriptions v-if="record" :column="1" bordered size="small">
      <Descriptions.Item label="应用名称">
        {{ record.appName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="APPID">
        {{ record.appId || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="归属部门">
        {{ record.deptName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="认证粒度">
        {{ record.authGranularity || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="状态">
        <Tag :color="record.enabled ? 'success' : 'default'">
          {{ record.enabled ? '启用' : '停用' }}
        </Tag>
      </Descriptions.Item>
      <Descriptions.Item label="对接人">
        {{ record.contactName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="全局回调地址">
        {{ record.callbackUrl || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="创建时间">
        {{ record.createTime || '-' }}
      </Descriptions.Item>
    </Descriptions>
  </Modal>
</template>
