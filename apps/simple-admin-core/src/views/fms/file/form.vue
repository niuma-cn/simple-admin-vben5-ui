<script lang="ts" setup>
import type { fileInfo } from '#/api/fms/model/fileModel';

import { type FormModalData, useVbenForm } from '#/adapter/form';
import { updateFileInfo } from '#/api/fms/file';
import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { message } from 'ant-design-vue';
import { ref } from 'vue';

import { dataFormSchemas } from './schemas';

defineOptions({
  name: 'FileForm',
});

const isUpdate = ref(false);

async function onSubmit(values: Record<string, any>) {
  const gridApi = modalApi.getData()?.gridApi;
  const result = await updateFileInfo(values as fileInfo);
  if (result.code === 0) {
    message.success(result.msg);
    gridApi?.reload();
  }
}

const [Form, formApi] = useVbenForm({
  handleSubmit: onSubmit,
  schema: [...(dataFormSchemas.schema as any)],
  showDefaultActions: false,
  layout: 'vertical',
});

const [Modal, modalApi] = useVbenModal<FormModalData<fileInfo>>({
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
    const data = modalApi.getData();
    isUpdate.value = data?.isUpdate ?? false;
    if (isOpen) {
      formApi.setValues(data?.record ?? {});
    }
    modalApi.setState({
      title: isUpdate.value ? $t('fms.file.editFile') : $t('fms.file.addFile'),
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
