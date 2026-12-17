<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { OaLeave } from '#/api/oa/leave';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { createLeave, leaveId, updateLeave } from '#/api/oa/leave';

defineOptions({
  name: 'OaLeaveForm',
});

/** 请假类别选项，与列表筛选（oa-app 请假申请）保持一致。 */
const leaveCategoryOptions = [
  '事假',
  '病假',
  '补休',
  '婚假',
  '丧假',
  '产假',
  '小产假',
  '哺乳假',
  '陪产假',
  '其他',
].map((label) => ({ label, value: label }));

const record = ref<Partial<OaLeave>>({});
const isUpdate = ref(false);
const gridApi = ref();

const dataFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: leaveCategoryOptions,
        placeholder: '请选择请假类别',
      },
      fieldName: 'leaveType',
      label: '请假类别',
      rules: 'required',
    },
    {
      component: 'DatePicker',
      componentProps: {
        class: 'w-full',
        format: 'YYYY-MM-DD HH:mm',
        placeholder: '请选择开始时间',
        showTime: true,
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
      },
      fieldName: 'startTime',
      label: '请假开始时间',
      rules: 'required',
    },
    {
      component: 'DatePicker',
      componentProps: {
        class: 'w-full',
        format: 'YYYY-MM-DD HH:mm',
        placeholder: '请选择结束时间',
        showTime: true,
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
      },
      fieldName: 'endTime',
      label: '请假结束时间',
      rules: 'required',
    },
    {
      component: 'Textarea',
      componentProps: {
        class: 'w-full',
        maxlength: 1000,
        placeholder: '请输入请假原因',
        rows: 4,
        showCount: true,
      },
      fieldName: 'reason',
      label: '请假原因',
      rules: 'required',
    },
  ],
};

async function onSubmit(values: Record<string, any>) {
  const payload = {
    endTime: values.endTime,
    leaveType: values.leaveType,
    reason: values.reason,
    startTime: values.startTime,
  };

  const version = record.value.version ?? 0;
  if (isUpdate.value && version < 1) {
    message.error('请假单版本缺失，请刷新列表后重试');
    return;
  }

  const result = isUpdate.value
    ? await updateLeave(leaveId(record.value.id), { ...payload, version })
    : await createLeave(payload);
  if (result.code === 0) {
    message.success(result.msg);
    await gridApi.value?.reload();
  }
}

const [Form, formApi] = useVbenForm({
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
    const values = await formApi.getValues();
    if (
      values.startTime &&
      values.endTime &&
      values.endTime <= values.startTime
    ) {
      message.error('结束时间必须晚于开始时间');
      return;
    }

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
      record?: Partial<OaLeave>;
    };
    isUpdate.value = data.isUpdate ?? false;
    record.value = isOpen ? (data.record ?? {}) : {};
    gridApi.value = isOpen ? data.gridApi : null;

    if (isOpen) {
      if (isUpdate.value) {
        formApi.setValues(record.value);
      } else {
        formApi.reset();
      }
    }

    modalApi.setState({
      title: isUpdate.value ? '编辑请假申请' : '新增请假申请',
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
