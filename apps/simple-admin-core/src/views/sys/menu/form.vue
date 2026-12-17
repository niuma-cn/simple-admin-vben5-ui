<script lang="ts" setup>
import type { MenuInfoPlain } from '#/api/sys/model/menuModel';

import { useVbenForm } from '#/adapter/form';
import { createPlatformMenu, updatePlatformMenu } from '#/api/sys/menu';
import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { message } from 'ant-design-vue';
import { ref } from 'vue';

import { dataFormSchemas } from './schemas';

defineOptions({
  name: 'MenuForm',
});

const record = ref();
const isUpdate = ref(false);
const gridApi = ref();
// 目标系统：由列表页按「所属系统」下拉的当前选择传入（平台菜单管理为跨系统编辑）。
const targetSystemId = ref<number>(0);

async function onSubmit(values: Record<string, any>) {
  values.id = isUpdate.value ? values.id : 0;
  values.systemId = targetSystemId.value;
  if (values.menuType === 2) {
    values.hideMenu = true;
  }

  const result = isUpdate.value
    ? await updatePlatformMenu({
        ...values,
        id: record.value?.id,
        version: record.value?.version,
      } as MenuInfoPlain)
    : await createPlatformMenu(values as MenuInfoPlain);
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
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  wrapperClass: 'grid-cols-2',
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
    isUpdate.value = modalApi.getData()?.isUpdate;
    record.value = isOpen ? modalApi.getData()?.record || {} : {};
    gridApi.value = isOpen ? modalApi.getData()?.gridApi : null;
    targetSystemId.value = isOpen ? modalApi.getData()?.systemId ?? 0 : 0;
    if (isOpen) {
      formApi.setValues(record.value);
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
