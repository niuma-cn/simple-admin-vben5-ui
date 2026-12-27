<script lang="ts" setup>
import type { MenuInfoPlain } from '#/api/sys/model/menuModel';

import { type FormModalData, useVbenForm } from '#/adapter/form';
import { createMenu, updateMenu } from '#/api/sys/menu';
import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { message } from 'ant-design-vue';
import { ref } from 'vue';

import { dataFormSchemas } from './schemas';

defineOptions({
  name: 'MenuForm',
});

const isUpdate = ref(false);

async function onSubmit(values: Record<string, any>) {
  const gridApi = modalApi.getData()?.gridApi;
  values.id = isUpdate.value ? values.id : 0;
  if (values.menuType === 2) {
    values.hideMenu = true;
  }

  const result = isUpdate.value
    ? await updateMenu(values as MenuInfoPlain)
    : await createMenu(values as MenuInfoPlain);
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
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  wrapperClass: 'grid-cols-2',
});

const [Modal, modalApi] = useVbenModal<FormModalData<MenuInfoPlain>>({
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
      title: isUpdate.value ? $t('sys.menu.editMenu') : $t('sys.menu.addMenu'),
    });
  },
});

defineExpose(modalApi);
</script>
<template>
  <Modal class="w-1/2">
    <Form />
  </Modal>
</template>
