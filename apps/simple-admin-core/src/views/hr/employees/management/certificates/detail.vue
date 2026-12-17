<script lang="ts" setup>
import type { Certificate } from '#/api/hr/certificate';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, Tag } from 'ant-design-vue';

import { certificateStatusMap } from './constants';

defineOptions({
  name: 'HrCertificateDetail',
});

const record = ref<Certificate>();

const [Modal, modalApi] = useVbenModal<any>({
  confirmText: '关闭',
  fullscreenButton: false,
  showCancelButton: false,
  onConfirm() {
    modalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    const data = (modalApi.getData() ?? {}) as { record?: Certificate };
    record.value = isOpen ? data.record : undefined;
    modalApi.setState({ title: '证书详情' });
  },
});

defineExpose(modalApi);
</script>

<template>
  <Modal>
    <Descriptions v-if="record" :column="1" bordered size="small">
      <Descriptions.Item label="姓名">
        {{ record.employeeName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="员工账号">
        {{ record.userAccount || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="工号">
        {{ record.employeeNo || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="部门">
        {{ record.deptName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="岗位">
        {{ record.positionName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="证书编号">
        {{ record.certificateNo || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="证书类型">
        {{ record.certificateType || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="考过科目">
        {{ record.passedSubjects || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="状态">
        <Tag
          v-if="certificateStatusMap[record.status]"
          :color="certificateStatusMap[record.status]?.color"
        >
          {{ certificateStatusMap[record.status]?.label }}
        </Tag>
        <span v-else>-</span>
      </Descriptions.Item>
      <Descriptions.Item label="取得日期">
        {{ record.acquiredDate || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="转入投资公司日期">
        {{ record.transferDate || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="更新人">
        {{ record.updaterName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="更新时间">
        {{ record.updateTime || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="编号">
        {{ record.code || '-' }}
      </Descriptions.Item>
    </Descriptions>
  </Modal>
</template>
