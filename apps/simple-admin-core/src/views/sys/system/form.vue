<script lang="ts" setup>
import type { SystemInfo } from '#/api/sys/model/systemModel';

import { useVbenForm } from '#/adapter/form';
import { createSystem, updateSystem } from '#/api/sys/system';
import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { message } from 'ant-design-vue';
import { ref } from 'vue';

import { dataFormSchemas } from './schemas';

defineOptions({
  name: 'SystemForm',
});

const record = ref();
const isUpdate = ref(false);
const gridApi = ref();

async function onSubmit(values: Record<string, any>) {
  const result = isUpdate.value
    ? await updateSystem({
        ...values,
        id: record.value?.id,
        version: record.value?.version,
      } as SystemInfo)
    : await createSystem(values as SystemInfo);
  if (result.code === 0) {
    message.success(result.msg);
    gridApi.value.reload();
  }
}

const [Form, formApi] = useVbenForm({
  handleSubmit: onSubmit,
  schema: [...(dataFormSchemas.schema as any)],
  showDefaultActions: false,
  layout: 'vertical',
});

const [Modal, modalApi] = useVbenModal<any>({
  fullscreenButton: false,
  onCancel() {
    modalApi.close();
  },
  onConfirm: async () => {
    const validationResult = await formApi.validate();
    if (validationResult.valid) {
      await formApi.submitForm();
      modalApi.close();
    }
  },
  onOpenChange(isOpen: boolean) {
    const modalData = isOpen
      ? (modalApi.getData() as any) || {}
      : ({} as any);
    isUpdate.value = modalData.isUpdate;
    record.value = modalData.record || {};
    gridApi.value = modalData.gridApi ?? null;
    if (isOpen) {
      formApi.setValues(record.value);
    }
    modalApi.setState({
      title: isUpdate.value
        ? $t('sys.system.edit')
        : $t('sys.system.create'),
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
