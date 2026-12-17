<script lang="ts" setup>
import type { Mcn } from '#/api/traffic/mcn';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, Tag } from 'ant-design-vue';

import { formatYuan, mcnStatusMap, mcnTypeColor } from './constants';

defineOptions({
  name: 'TrafficMcnDetail',
});

const record = ref<Mcn>();

const [Modal, modalApi] = useVbenModal<any>({
  confirmText: '关闭',
  fullscreenButton: false,
  showCancelButton: false,
  onConfirm() {
    modalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    const data = (modalApi.getData() ?? {}) as { record?: Mcn };
    record.value = isOpen ? data.record : undefined;
    modalApi.setState({ title: 'MCN 详情' });
  },
});

defineExpose(modalApi);
</script>

<template>
  <Modal>
    <Descriptions v-if="record" :column="1" bordered size="small">
      <Descriptions.Item label="MCN名称">
        {{ record.mcnName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="MCN类型">
        <Tag :color="mcnTypeColor[record.mcnType] ?? 'default'">
          {{ record.mcnType || '-' }}
        </Tag>
      </Descriptions.Item>
      <Descriptions.Item label="媒体账号">
        {{ record.mediaAccount || '0' }}
      </Descriptions.Item>
      <Descriptions.Item label="所属事业部">
        {{ record.businessUnit || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="合作状态">
        <Tag
          v-if="mcnStatusMap[record.cooperationStatus]"
          :color="mcnStatusMap[record.cooperationStatus]?.color"
        >
          {{ mcnStatusMap[record.cooperationStatus]?.label }}
        </Tag>
        <span v-else>-</span>
      </Descriptions.Item>
      <Descriptions.Item label="本月有效线索">
        {{ record.monthlyValidLeads }}
      </Descriptions.Item>
      <Descriptions.Item label="有效率">
        {{ record.efficiencyRate }}%
      </Descriptions.Item>
      <Descriptions.Item label="成交金额">
        {{ formatYuan(record.dealAmount) }}
      </Descriptions.Item>
      <Descriptions.Item label="结算金额">
        {{ formatYuan(record.settlementAmount) }}
      </Descriptions.Item>
      <Descriptions.Item label="更新人">
        {{ record.updaterName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="更新时间">
        {{ record.updateTime || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="编号">
        {{ record.code }}
      </Descriptions.Item>
    </Descriptions>
  </Modal>
</template>
