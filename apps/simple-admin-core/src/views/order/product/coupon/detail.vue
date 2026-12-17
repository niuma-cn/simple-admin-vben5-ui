<script lang="ts" setup>
import type { Coupon } from '#/api/order/coupon';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, Tag } from 'ant-design-vue';

import {
  couponStatusMap,
  couponValidityMap,
  formatCouponAmount,
} from './constants';

defineOptions({
  name: 'OrderCouponDetail',
});

const record = ref<Coupon>();

const [Modal, modalApi] = useVbenModal<any>({
  confirmText: '关闭',
  fullscreenButton: false,
  showCancelButton: false,
  onConfirm() {
    modalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    const data = (modalApi.getData() ?? {}) as { record?: Coupon };
    record.value = isOpen ? data.record : undefined;
    modalApi.setState({ title: '优惠券详情' });
  },
});

defineExpose(modalApi);
</script>

<template>
  <Modal>
    <Descriptions v-if="record" :column="1" bordered size="small">
      <Descriptions.Item label="券ID">
        {{ record.couponNo || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="券名称">
        {{ record.couponName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="金额">
        {{ formatCouponAmount(record.amount) }}
      </Descriptions.Item>
      <Descriptions.Item label="有效期">
        {{ record.validFrom || '-' }} 至 {{ record.validTo || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="可用事业部">
        {{ record.usableDepts?.length ? record.usableDepts.join('、') : '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="可用商品">
        {{ record.usableProducts || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="下单路径">
        {{ record.orderPath || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="使用/领取">
        {{ record.usedCount }} / {{ record.claimedCount }}
      </Descriptions.Item>
      <Descriptions.Item label="状态">
        <Tag
          v-if="couponStatusMap[record.status]"
          :color="couponStatusMap[record.status]?.color"
        >
          {{ couponStatusMap[record.status]?.label }}
        </Tag>
        <span v-else>-</span>
      </Descriptions.Item>
      <Descriptions.Item label="有效性">
        <Tag
          v-if="couponValidityMap[record.validity]"
          :color="couponValidityMap[record.validity]?.color"
        >
          {{ couponValidityMap[record.validity]?.label }}
        </Tag>
        <span v-else>-</span>
      </Descriptions.Item>
      <Descriptions.Item label="更新人">
        {{ record.updaterName || '-' }}
      </Descriptions.Item>
      <Descriptions.Item label="更新时间">
        {{ record.updateTime || '-' }}
      </Descriptions.Item>
    </Descriptions>
  </Modal>
</template>
