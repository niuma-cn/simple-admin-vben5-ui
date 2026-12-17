<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { Mcn } from '#/api/traffic/mcn';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { createMcn, mcnId, updateMcn } from '#/api/traffic/mcn';

import {
  businessUnitOptions,
  mcnStatusOptions,
  mcnTypeOptions,
  yuanToCents,
} from './constants';

defineOptions({
  name: 'TrafficMcnForm',
});

const record = ref<Partial<Mcn>>({});
const isUpdate = ref(false);
const gridApi = ref();

const dataFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入MCN名称' },
      fieldName: 'mcnName',
      label: 'MCN名称',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: mcnTypeOptions,
        placeholder: '请选择MCN类型',
      },
      defaultValue: '自营',
      fieldName: 'mcnType',
      label: 'MCN类型',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入媒体账号' },
      defaultValue: '0',
      fieldName: 'mediaAccount',
      label: '媒体账号',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: businessUnitOptions,
        placeholder: '请选择所属事业部',
      },
      fieldName: 'businessUnit',
      label: '所属事业部',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: mcnStatusOptions,
        placeholder: '请选择合作状态',
      },
      defaultValue: 1,
      fieldName: 'cooperationStatus',
      label: '合作状态',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入本月有效线索' },
      defaultValue: 0,
      fieldName: 'monthlyValidLeads',
      label: '本月有效线索',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '0-100' },
      defaultValue: 0,
      fieldName: 'efficiencyRate',
      label: '有效率(%)',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入成交金额（元）' },
      defaultValue: 0,
      fieldName: 'dealAmountYuan',
      label: '成交金额(元)',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入结算金额（元）' },
      defaultValue: 0,
      fieldName: 'settlementAmountYuan',
      label: '结算金额(元)',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '如 40' },
      fieldName: 'code',
      label: '编号',
    },
  ],
};

async function onSubmit(values: Record<string, any>) {
  const payload = {
    businessUnit: values.businessUnit,
    code: values.code ? Number(values.code) : undefined,
    dealAmount: yuanToCents(values.dealAmountYuan),
    efficiencyRate: Number(values.efficiencyRate ?? 0),
    mcnType: values.mcnType,
    mediaAccount: values.mediaAccount,
    monthlyValidLeads: Number(values.monthlyValidLeads ?? 0),
    mcnName: values.mcnName,
    settlementAmount: yuanToCents(values.settlementAmountYuan),
    cooperationStatus: values.cooperationStatus,
  };

  const version = record.value.version ?? 0;
  if (isUpdate.value && version < 1) {
    message.error('记录版本缺失，请刷新列表后重试');
    return;
  }

  const result = isUpdate.value
    ? await updateMcn(mcnId(record.value.id), { ...payload, version })
    : await createMcn(payload);
  if (result.code === 0) {
    message.success(result.msg);
  }

  await gridApi.value?.reload();
}

const [Form, formApi] = useVbenForm({
  commonConfig: { labelWidth: 120 },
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
      record?: Partial<Mcn>;
    };
    isUpdate.value = data.isUpdate ?? false;
    record.value = isOpen ? (data.record ?? {}) : {};
    gridApi.value = isOpen ? data.gridApi : null;

    if (isOpen) {
      if (isUpdate.value) {
        formApi.setValues({
          ...record.value,
          dealAmountYuan: ((record.value.dealAmount ?? 0) / 100).toFixed(2),
          settlementAmountYuan: (
            (record.value.settlementAmount ?? 0) / 100
          ).toFixed(2),
        });
      } else {
        formApi.reset();
      }
    }

    modalApi.setState({
      title: isUpdate.value ? '编辑 MCN' : '新增 MCN',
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
