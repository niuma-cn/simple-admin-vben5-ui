<script lang="ts" setup>
import type { OauthProviderInfo } from '#/api/sys/model/oauthProviderModel';

import { type FormModalData, useVbenForm } from '#/adapter/form';
import {
  createOauthProvider,
  updateOauthProvider,
} from '#/api/member/oauthProvider';
import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { message } from 'ant-design-vue';
import { ref } from 'vue';

import { dataFormSchemas } from './schemas';

defineOptions({
  name: 'OauthProviderForm',
});

const isUpdate = ref(false);

async function onSubmit(values: Record<string, any>) {
  const gridApi = modalApi.getData()?.gridApi;
  const result = isUpdate.value
    ? await updateOauthProvider(values as OauthProviderInfo)
    : await createOauthProvider(values as OauthProviderInfo);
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

const [Modal, modalApi] = useVbenModal<FormModalData<OauthProviderInfo>>({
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
      title: isUpdate.value
        ? $t('sys.oauth.editProvider')
        : $t('sys.oauth.addProvider'),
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
