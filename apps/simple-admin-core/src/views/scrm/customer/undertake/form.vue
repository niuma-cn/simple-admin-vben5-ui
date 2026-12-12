<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type {
  UndertakeInfo,
  UndertakeProductOption,
  UndertakeSaveReq,
} from '#/api/scrm/undertake';

import { onMounted, ref } from 'vue';

import { useVbenForm } from '#/adapter/form';
import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';

import {
  createUndertake,
  getUndertakeProducts,
  undertakeId,
  updateUndertake,
} from '#/api/scrm/undertake';

defineOptions({
  name: 'UndertakeForm',
});

const record = ref<Partial<UndertakeInfo>>({});
const isUpdate = ref(false);
const gridApi = ref();
const productOptions = ref<UndertakeProductOption[]>([]);

const statusOptions = [
  { label: '待承接', value: 1 },
  { label: '已承接', value: 2 },
  { label: '已失效', value: 3 },
];

onMounted(async () => {
  try {
    const res = await getUndertakeProducts();
    productOptions.value = res.data?.products ?? [];
  } catch {
    productOptions.value = [];
  }
});

async function onSubmit(values: Record<string, any>) {
  const productName =
    productOptions.value.find(
      (item) => Number(item.productId) === Number(values.productId),
    )?.productName ??
    record.value.productName ??
    '';

  const payload: UndertakeSaveReq = {
    contactQr: values.contactQr,
    customerAccount: values.customerAccount,
    customerName: values.customerName,
    customerNickname: values.customerNickname,
    orderNo: values.orderNo,
    payTime: values.payTime,
    productId: Number(values.productId),
    productName,
    remark: values.remark,
    sales: values.sales,
    status: Number(values.status),
    teacher: values.teacher,
    undertakeEmployee: values.undertakeEmployee,
  };

  const result = isUpdate.value
    ? await updateUndertake(undertakeId(record.value.name), payload)
    : await createUndertake(payload);
  if (result.code === 0) {
    message.success(result.msg);
    await gridApi.value?.reload();
  }
}

const dataFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      dependencies: { show: false, triggerFields: ['name'] },
      fieldName: 'name',
      label: '资源名',
    },
    {
      component: 'DatePicker',
      componentProps: {
        class: 'w-full',
        placeholder: '请选择缴费时间',
        showTime: true,
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
      },
      fieldName: 'payTime',
      label: '缴费时间',
      rules: 'required',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        api: getUndertakeProducts,
        class: 'w-full',
        filterable: true,
        labelField: 'productName',
        placeholder: '请选择商品名称',
        resultField: 'data.products',
        valueField: 'productId',
      },
      fieldName: 'productId',
      label: '缴费商品',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: { class: 'w-full', placeholder: '请输入客户账号' },
      fieldName: 'customerAccount',
      label: '客户账号',
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: { class: 'w-full', placeholder: '请输入客户姓名' },
      fieldName: 'customerName',
      label: '客户姓名',
    },
    {
      component: 'Input',
      componentProps: { class: 'w-full', placeholder: '请输入客户昵称' },
      fieldName: 'customerNickname',
      label: '客户昵称',
    },
    {
      component: 'Input',
      componentProps: { class: 'w-full', placeholder: '请输入关联老师' },
      fieldName: 'teacher',
      label: '关联老师',
    },
    {
      component: 'Input',
      componentProps: { class: 'w-full', placeholder: '请输入关联订单号' },
      fieldName: 'orderNo',
      label: '关联订单',
    },
    {
      component: 'Input',
      componentProps: { class: 'w-full', placeholder: '请输入销售' },
      fieldName: 'sales',
      label: '销售',
    },
    {
      component: 'Input',
      componentProps: { class: 'w-full', placeholder: '请输入承接员工' },
      fieldName: 'undertakeEmployee',
      label: '承接员工',
    },
    {
      component: 'Input',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入企微二维码图片 URL',
      },
      fieldName: 'contactQr',
      label: '联系方式',
    },
    {
      component: 'Textarea',
      componentProps: {
        class: 'w-full',
        maxlength: 255,
        placeholder: '请输入备注',
        rows: 3,
        showCount: true,
      },
      fieldName: 'remark',
      label: '备注',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: statusOptions,
        placeholder: '请选择客户状态',
      },
      defaultValue: 1,
      fieldName: 'status',
      label: '客户状态',
      rules: 'required',
    },
  ],
};

const [Form, formApi] = useVbenForm({
  handleSubmit: onSubmit,
  layout: 'vertical',
  schema: [...(dataFormSchemas.schema as any)],
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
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
      record?: Partial<UndertakeInfo>;
    };
    isUpdate.value = data.isUpdate ?? false;
    record.value = isOpen ? (data.record ?? {}) : {};
    gridApi.value = isOpen ? data.gridApi : null;

    if (isOpen) {
      const init: Partial<UndertakeInfo> = { ...record.value };
      // 兼容历史数据只有商品名称、没有 product_id 的情况：按名称反查选项 ID。
      if (!init.productId && init.productName) {
        init.productId = productOptions.value.find(
          (item) => item.productName === init.productName,
        )?.productId;
      }
      formApi.setValues(init);
    }

    modalApi.setState({
      title: isUpdate.value ? '编辑承接' : '新增承接',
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
