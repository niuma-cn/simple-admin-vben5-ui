<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { Certificate } from '#/api/hr/certificate';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  certificateId,
  createCertificate,
  updateCertificate,
} from '#/api/hr/certificate';

import {
  certificateDeptOptions,
  certificateStatusOptions,
  certificateTypeOptions,
} from './constants';

defineOptions({
  name: 'HrCertificateForm',
});

const record = ref<Partial<Certificate>>({});
const isUpdate = ref(false);
const gridApi = ref();

const dataFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入姓名' },
      fieldName: 'employeeName',
      label: '姓名',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入员工账号' },
      fieldName: 'userAccount',
      label: '员工账号',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入工号' },
      fieldName: 'employeeNo',
      label: '工号',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: certificateDeptOptions,
        placeholder: '请选择部门',
      },
      fieldName: 'deptName',
      label: '部门',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入岗位' },
      fieldName: 'positionName',
      label: '岗位',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入证书编号' },
      fieldName: 'certificateNo',
      label: '证书编号',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: certificateTypeOptions,
        placeholder: '请选择证书类型',
      },
      fieldName: 'certificateType',
      label: '证书类型',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '多个科目用、分隔' },
      fieldName: 'passedSubjects',
      label: '考过科目',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: certificateStatusOptions,
        placeholder: '请选择状态',
      },
      defaultValue: 1,
      fieldName: 'status',
      label: '状态',
      rules: 'required',
    },
    {
      component: 'DatePicker',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择取得日期',
        valueFormat: 'YYYY-MM-DD',
      },
      fieldName: 'acquiredDate',
      label: '取得日期',
    },
    {
      component: 'DatePicker',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择转入日期',
        valueFormat: 'YYYY-MM-DD',
      },
      fieldName: 'transferDate',
      label: '转入投资公司日期',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '如 6829' },
      fieldName: 'code',
      label: '编号',
    },
  ],
};

async function onSubmit(values: Record<string, any>) {
  const payload = {
    acquiredDate: values.acquiredDate,
    certificateNo: values.certificateNo,
    certificateType: values.certificateType,
    code: values.code ? Number(values.code) : undefined,
    deptName: values.deptName,
    employeeNo: values.employeeNo,
    employeeName: values.employeeName,
    passedSubjects: values.passedSubjects,
    positionName: values.positionName,
    status: values.status,
    transferDate: values.transferDate,
    userAccount: values.userAccount,
  };

  const version = record.value.version ?? 0;
  if (isUpdate.value && version < 1) {
    message.error('记录版本缺失，请刷新列表后重试');
    return;
  }

  const result = isUpdate.value
    ? await updateCertificate(certificateId(record.value.id), {
        ...payload,
        version,
      })
    : await createCertificate(payload);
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
      record?: Partial<Certificate>;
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
      title: isUpdate.value ? '编辑证书' : '新增证书',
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
