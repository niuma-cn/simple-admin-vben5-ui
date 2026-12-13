<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { HrEmployee } from '#/api/hr/employee';

import { h, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Tag } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getEmployeeList } from '#/api/hr/employee';
import { GetDictionaryDetailByDictionaryName } from '#/api/sys/dictionaryDetail';

defineOptions({
  name: 'HrEmployeeRoster',
});

/** 任职状态（对齐参考 zzqk）：1 在职 / 3 离职；2 试用为遗留值兜底。 */
const employmentStatusMap: Record<number, { color: string; label: string }> = {
  1: { color: 'success', label: '在职' },
  2: { color: 'processing', label: '试用' },
  3: { color: 'default', label: '离职' },
};

/** 用工类型（对齐参考 yglx，契约值 +1 避让 0=全部）：1 实习 / 2 试用 / 3 正式。 */
const employmentTypeMap: Record<number, string> = {
  1: '实习',
  2: '试用',
  3: '正式',
};

/** 性别（对齐参考）：0 未知 / 1 男 / 2 女。 */
const genderMap: Record<number, string> = {
  0: '未知',
  1: '男',
  2: '女',
};

const defaultEndDate = dayjs().endOf('month').format('YYYY-MM-DD');
const defaultStartDate = dayjs().startOf('month').format('YYYY-MM-DD');

/** 办公地址/岗位类型下拉选项来自本地字典（对齐参考页面 ssgs/gwlx 字典驱动）。 */
const officeAddressOptions = ref<{ label: string; value: string }[]>([]);
const positionTypeOptions = ref<{ label: string; value: number }[]>([]);

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Select',
      componentProps: {
        allowClear: false,
        options: [
          { label: '入职时间', value: 'entry' },
          { label: '转正时间', value: 'regular' },
          { label: '离职时间', value: 'leave' },
        ],
        placeholder: '时间类型',
      },
      defaultValue: 'entry',
      fieldName: 'dateType',
      label: '时间类型',
    },
    {
      component: 'RangePicker',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
      },
      defaultValue: [defaultStartDate, defaultEndDate] as [string, string],
      fieldName: 'dateRange',
      label: '日期区间',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入姓名' },
      fieldName: 'name',
      label: '姓名',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入手机号码' },
      fieldName: 'phone',
      label: '手机号码',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: '在职', value: 1 },
          { label: '离职', value: 3 },
        ],
        placeholder: '请选择状态',
      },
      fieldName: 'employmentStatus',
      label: '状态',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入部门' },
      fieldName: 'departmentName',
      label: '部门',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入岗位' },
      fieldName: 'positionName',
      label: '岗位',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        mode: 'multiple',
        options: officeAddressOptions.value,
        placeholder: '请选择办公地址',
      },
      fieldName: 'officeAddresses',
      label: '办公地址',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        mode: 'multiple',
        options: positionTypeOptions.value,
        placeholder: '请选择岗位类型',
      },
      fieldName: 'positionTypes',
      label: '岗位类型',
    },
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入完整身份证号（精确查询）',
      },
      fieldName: 'idCard',
      label: '身份证号',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入员工账号关键字' },
      fieldName: 'userAccount',
      label: '员工账号',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入企微账号关键字' },
      fieldName: 'wecomAccount',
      label: '企微账号',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

/** 表单筛选 → 扁平查询参数；日期类型交给后端 dateType 处理。 */
function buildQuery(values: Record<string, any>) {
  const text = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';
  const [dateStart, dateEnd] = Array.isArray(values.dateRange)
    ? values.dateRange
    : [];

  const officeAddresses: string[] = Array.isArray(values.officeAddresses)
    ? values.officeAddresses
    : [];
  const positionTypes: number[] = Array.isArray(values.positionTypes)
    ? values.positionTypes
    : [];

  return {
    dateType: values.dateType,
    dateStart: dateStart || undefined,
    dateEnd: dateEnd || undefined,
    name: text(values.name) || undefined,
    phone: text(values.phone) || undefined,
    idCard: text(values.idCard) || undefined,
    departmentName: text(values.departmentName) || undefined,
    positionName: text(values.positionName) || undefined,
    employmentStatus: values.employmentStatus || undefined,
    employmentType: values.employmentType || undefined,
    officeAddresses: officeAddresses.length > 0 ? officeAddresses : undefined,
    positionTypes: positionTypes.length > 0 ? positionTypes : undefined,
    userAccount: text(values.userAccount) || undefined,
    wecomAccount: text(values.wecomAccount) || undefined,
  };
}

const gridOptions: VxeGridProps<HrEmployee> = {
  columns: [
    { fixed: 'left', title: '序号', type: 'seq', width: 60 },
    { field: 'employeeName', fixed: 'left', minWidth: 110, title: '姓名' },
    { align: 'center', field: 'employeeNo', minWidth: 116, title: '工号' },
    { field: 'deptName', minWidth: 150, title: '部门' },
    { align: 'center', field: 'mobileMasked', minWidth: 132, title: '手机号' },
    { align: 'center', field: 'idCard', minWidth: 200, title: '身份证号码' },
    { field: 'positionName', minWidth: 140, title: '岗位' },
    {
      align: 'center',
      field: 'employmentStatus',
      minWidth: 96,
      title: '员工状态',
      slots: {
        default: ({ row }) => {
          const status = employmentStatusMap[row.employmentStatus];
          return status
            ? h(Tag, { color: status.color }, () => status.label)
            : '';
        },
      },
    },
    {
      align: 'center',
      field: 'employmentType',
      minWidth: 108,
      title: '用工类型',
      slots: {
        default: ({ row }) => employmentTypeMap[row.employmentType] ?? '',
      },
    },
    {
      align: 'center',
      field: 'regularDate',
      minWidth: 112,
      title: '转正日期',
    },
    { align: 'center', field: 'hireDate', minWidth: 112, title: '入职时间' },
    { align: 'center', field: 'leaveDate', minWidth: 112, title: '离职日期' },
    { align: 'center', field: 'birthday', minWidth: 112, title: '出生日期' },
    // —— 以下列对齐参考系统全部可显示列，默认隐藏，可通过工具栏「自定义显示列」开启 ——
    {
      align: 'center',
      field: 'age',
      minWidth: 80,
      title: '年龄',
      visible: false,
    },
    {
      align: 'center',
      field: 'gender',
      minWidth: 80,
      title: '性别',
      slots: {
        default: ({ row }) => genderMap[row.gender] ?? '',
      },
      visible: false,
    },
    {
      field: 'officeAddress',
      minWidth: 120,
      title: '办公地址',
      visible: false,
    },
    { field: 'userAccount', minWidth: 130, title: '员工账号', visible: false },
    { field: 'wecomAccount', minWidth: 130, title: '企微账号', visible: false },
    { field: 'email', minWidth: 200, title: '邮箱', visible: false },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    layouts: ['PrevPage', 'NextPage', 'Total'],
    pageSize: 20,
  },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const res = await getEmployeeList({
          ...buildQuery((formValues ?? {}) as Record<string, any>),
          page: page.currentPage,
          pageSize: page.pageSize,
          sortField: 'createTime',
          sortOrder: 'desc',
        });

        return { data: res.data.data, total: res.data.total };
      },
    },
  },
  toolbarConfig: { custom: true },
};

const [Grid] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

async function loadFilterOptions() {
  try {
    const res = await GetDictionaryDetailByDictionaryName({
      name: 'office_address',
    });
    officeAddressOptions.value = (res.data.data ?? []).map((item) => ({
      label: item.title ?? '',
      value: item.value ?? '',
    }));
  } catch {
    officeAddressOptions.value = [];
  }
  try {
    const res = await GetDictionaryDetailByDictionaryName({
      name: 'position_type',
    });
    positionTypeOptions.value = (res.data.data ?? []).map((item) => ({
      label: item.title ?? '',
      value: Number(item.value ?? 0),
    }));
  } catch {
    positionTypeOptions.value = [];
  }
}

onMounted(() => {
  loadFilterOptions();
});
</script>

<template>
  <Page auto-content-height>
    <Grid />
  </Page>
</template>
