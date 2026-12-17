<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { PayrollApp } from '#/api/compliance/payrollApp';

import { h, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Modal as AntModal, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPayrollApp,
  payrollAppId,
  updatePayrollApp,
} from '#/api/compliance/payrollApp';

import { authGranularityOptions, departmentOptions } from './data';

defineOptions({
  name: 'PayrollAppForm',
});

const record = ref<Partial<PayrollApp>>({});
const isUpdate = ref(false);
const gridApi = ref();

const dataFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入应用名称',
      },
      fieldName: 'appName',
      label: '应用名称',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: departmentOptions,
        placeholder: '请选择归属部门',
      },
      fieldName: 'deptName',
      label: '归属部门',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: authGranularityOptions,
        placeholder: '请选择认证粒度',
      },
      fieldName: 'authGranularity',
      label: '认证粒度',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入对接人',
      },
      fieldName: 'contactName',
      label: '对接人',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入全局回调地址',
      },
      fieldName: 'callbackUrl',
      label: '全局回调地址',
      rules: 'required',
    },
    {
      component: 'Switch',
      componentProps: { class: 'w-full' },
      defaultValue: true,
      fieldName: 'enabled',
      label: '状态',
    },
  ],
};

async function onSubmit(values: Record<string, any>) {
  const payload = {
    authGranularity: values.authGranularity,
    callbackUrl: values.callbackUrl,
    contactName: values.contactName,
    deptName: values.deptName,
    enabled: values.enabled ?? true,
    appName: values.appName,
  };

  if (isUpdate.value) {
    const version = record.value.version ?? 0;
    if (version < 1) {
      message.error('记录版本缺失，请刷新列表后重试');
      return;
    }

    const result = await updatePayrollApp(payrollAppId(record.value.id), {
      ...payload,
      version,
    });
    if (result.code === 0) {
      message.success(result.msg);
    }
  } else {
    const result = await createPayrollApp(payload);
    if (result.code === 0) {
      message.success(result.msg);
      showCreatedSecret(result.data.payrollApp, result.data.appSecret);
    }
  }

  await gridApi.value?.reload();
}

/** 新建成功后 APPID 与密钥只展示一次，避免密钥在列表中落明文。 */
function showCreatedSecret(app: PayrollApp, secret: string) {
  AntModal.success({
    content: h('div', { class: 'space-y-2 break-all text-sm' }, [
      h('div', `APPID：${app.appId}`),
      h('div', `密钥：${secret}`),
      h('div', { class: 'text-gray-500' }, '请立即保存，关闭后不再展示。'),
    ]),
    okText: '我知道了',
    title: '新建成功',
    width: 560,
  });
}

const [Form, formApi] = useVbenForm({
  commonConfig: { labelWidth: 'auto' },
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
      record?: Partial<PayrollApp>;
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
      title: isUpdate.value ? '编辑应用' : '新建应用',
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
