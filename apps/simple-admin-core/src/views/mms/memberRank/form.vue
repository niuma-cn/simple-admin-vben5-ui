<script lang="ts" setup>
import type { MemberRankInfo } from '#/api/member/model/memberRankModel';

import { type FormModalData, useVbenForm } from '#/adapter/form';
import { createMemberRank, updateMemberRank } from '#/api/member/memberRank';
import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { message } from 'ant-design-vue';
import { ref } from 'vue';

import { dataFormSchemas } from './schemas';

defineOptions({
  name: 'MemberRankForm',
});

const isUpdate = ref(false);

async function onSubmit(values: Record<string, any>) {
  const gridApi = modalApi.getData()?.gridApi;
  const result = isUpdate.value
    ? await updateMemberRank(values as MemberRankInfo)
    : await createMemberRank(values as MemberRankInfo);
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

const [Modal, modalApi] = useVbenModal<FormModalData<MemberRankInfo>>({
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
        ? $t('sys.memberRank.editMemberRank')
        : $t('sys.memberRank.addMemberRank'),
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
