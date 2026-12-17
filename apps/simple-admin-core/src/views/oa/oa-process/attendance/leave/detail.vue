<script lang="ts" setup>
import type { OaLeave } from '#/api/oa/leave';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, Tag } from 'ant-design-vue';

import { formatLeaveHours, leaveStatusMap } from './constants';

defineOptions({
  name: 'OaLeaveDetail',
});

const record = ref<OaLeave>();

const [Modal, modalApi] = useVbenModal<any>({
  confirmText: '关闭',
  fullscreenButton: false,
  showCancelButton: false,
  onConfirm() {
    modalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    const data = (modalApi.getData() ?? {}) as { record?: OaLeave };
    record.value = isOpen ? data.record : undefined;
    modalApi.setState({ title: '请假详情' });
  },
});

defineExpose(modalApi);
</script>

<template>
  <Modal>
    <Descriptions v-if="record" :column="1" bordered size="small">
      <Descriptions.Item label="申请单号">
        {{ record.requestNo || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="申请人">
        {{ record.applicantName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="申请部门">
        {{ record.deptName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="职务名称">
        {{ record.jobTitle || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="请假类别">
        {{ record.leaveType || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="请假开始时间">
        {{ record.startTime || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="请假结束时间">
        {{ record.endTime || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="请假合计">
        {{ formatLeaveHours(record.durationMinutes) }}
      </Descriptions.Item>
      <Descriptions.Item label="请假原因">
        {{ record.reason || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="审核状态">
        <Tag
          v-if="leaveStatusMap[record.status]"
          :color="leaveStatusMap[record.status]?.color"
        >
          {{ leaveStatusMap[record.status]?.label }}
        </Tag>
        <span v-else>-</span>
      </Descriptions.Item>
      <Descriptions.Item label="审批人">
        {{ record.approverName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="申请时间">
        {{ record.createTime || '-' }}
      </Descriptions.Item>
    </Descriptions>
  </Modal>
</template>
