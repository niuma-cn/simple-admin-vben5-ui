<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { Coupon } from '#/api/order/coupon';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { couponId, createCoupon, updateCoupon } from '#/api/order/coupon';

import {
  couponDeptOptions,
  couponStatusOptions,
  couponValidityOptions,
  orderPathOptions,
} from './constants';

defineOptions({
  name: 'OrderCouponForm',
});

const record = ref<Partial<Coupon>>({});
const isUpdate = ref(false);
const gridApi = ref();

const dataFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入优惠券名称' },
      fieldName: 'couponName',
      label: '券名称',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '如 9.99' },
      fieldName: 'amount',
      label: '金额',
      rules: 'required',
    },
    {
      component: 'RangePicker',
      componentProps: {
        class: 'w-full',
        placeholder: ['开始日期', '结束日期'],
        valueFormat: 'YYYY-MM-DD',
      },
      fieldName: 'validRange',
      label: '有效期',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        mode: 'multiple',
        options: couponDeptOptions,
        placeholder: '请选择可用事业部',
      },
      fieldName: 'usableDepts',
      label: '可用事业部',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '如 指定的2个SKU' },
      fieldName: 'usableProducts',
      label: '可用商品',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: orderPathOptions,
        placeholder: '请选择下单路径',
      },
      defaultValue: '侧边栏',
      fieldName: 'orderPath',
      label: '下单路径',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: couponStatusOptions.filter((item) => item.value !== 3),
        placeholder: '请选择状态',
      },
      defaultValue: 2,
      fieldName: 'status',
      label: '状态',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: couponValidityOptions,
        placeholder: '请选择有效性',
      },
      defaultValue: 1,
      fieldName: 'validity',
      label: '有效性',
      rules: 'required',
    },
  ],
};

async function onSubmit(values: Record<string, any>) {
  const [validFrom, validTo] = Array.isArray(values.validRange)
    ? values.validRange
    : [];
  const payload = {
    amount: values.amount,
    couponName: values.couponName,
    orderPath: values.orderPath,
    status: values.status,
    usableDepts: values.usableDepts ?? [],
    usableProducts: values.usableProducts,
    validFrom,
    validTo,
    validity: values.validity,
  };

  const version = record.value.version ?? 0;
  if (isUpdate.value && version < 1) {
    message.error('记录版本缺失，请刷新列表后重试');
    return;
  }

  const result = isUpdate.value
    ? await updateCoupon(couponId(record.value.id), { ...payload, version })
    : await createCoupon(payload);
  if (result.code === 0) {
    message.success(result.msg);
  }

  await gridApi.value?.reload();
}

const [Form, formApi] = useVbenForm({
  commonConfig: { labelWidth: 110 },
  handleSubmit: onSubmit,
  schema: [...(dataFormSchemas.schema as any)],
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal<any>({
  fullscreenButton: false,
  onCancel() {
    modalApi.close();
  },
  onConfirm: async () => {
    const result = await formApi.validate();
    if (result.valid) {
      await formApi.submitForm();
      modalApi.close();
    }
  },
  onOpenChange(isOpen: boolean) {
    const data = (modalApi.getData() ?? {}) as {
      gridApi?: any;
      isUpdate?: boolean;
      record?: Partial<Coupon>;
    };
    isUpdate.value = data.isUpdate ?? false;
    record.value = isOpen ? (data.record ?? {}) : {};
    gridApi.value = isOpen ? data.gridApi : null;

    if (isOpen) {
      if (isUpdate.value) {
        formApi.setValues({
          ...record.value,
          validRange: [record.value.validFrom, record.value.validTo],
        });
      } else {
        formApi.reset();
      }
    }

    modalApi.setState({
      title: isUpdate.value ? '编辑优惠券' : '新增优惠券',
    });
  },
});

defineExpose(modalApi);
</script>

<template>
  <Modal>
    <Form />
  </Modal>
</template>
