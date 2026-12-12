<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UndertakeConfig } from '#/api/scrm/undertakeConfig';

import { h, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Avatar } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getUndertakeConfigList,
  getUndertakeProductOptions,
} from '#/api/scrm/undertakeConfig';
import { getDepartmentList } from '#/api/sys/department';
import { getUserList } from '#/api/sys/user';
import { andFilter, orEquals, quote, toRfc3339 } from '#/utils/aip';

defineOptions({
  name: 'ScrmUndertakeConfig',
});

/** 客户状态选项，对齐参考页面（1 承接中 / 2 不承接）。 */
const statusOptions = [
  { label: '承接中', value: 1 },
  { label: '不承接', value: 2 },
];

/** 空字符串/空值统一显示 "-"，与参考系统列表一致。 */
function dash(value?: number | string) {
  if (value === undefined || value === null) {
    return '-';
  }
  const text = String(value).trim();
  return text === '' ? '-' : text;
}

/** 有效时间：长期有效 / 「开始 至 结束」，与参考页面一致。 */
function effectiveText(row: UndertakeConfig) {
  if (row.effectiveType === 1) {
    return '长期有效';
  }
  if (row.effectiveType === 2) {
    return `${dash(row.effectiveStart)} 至 ${dash(row.effectiveEnd)}`;
  }
  return '-';
}

/** 状态：承接中绿色、不承接红色（参考页面用文字颜色而非标签）。 */
function statusText(row: UndertakeConfig) {
  const option = statusOptions.find((item) => item.value === row.status);
  return option?.label || '-';
}

function statusClass(row: UndertakeConfig) {
  if (row.status === 1) {
    return 'text-green-600';
  }
  if (row.status === 2) {
    return 'text-red-600';
  }
  return '';
}

/** 头像 + 名称单元格（员工企微 / 员工姓名列）；名称为空时只显示 "-"。 */
function avatarCell(name: string, avatar: string) {
  const text = dash(name);
  if (text === '-') {
    return h('span', {}, '-');
  }
  return h('div', { class: 'flex items-center gap-2' }, [
    h(Avatar, { size: 24, src: avatar }, () => text.slice(0, 1)),
    h('span', {}, text),
  ]);
}

/** 逗号串拼接：过滤空值后 join，空数组返回 undefined（不参筛选）。 */
function joinIds(values?: Array<number | string>) {
  const list = (values ?? [])
    .map((value) => String(value ?? '').trim())
    .filter(Boolean);
  return list.length > 0 ? list.join(',') : undefined;
}

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入企微ID' },
      fieldName: 'wecomUserid',
      label: '企微ID',
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: getDepartmentList,
        filterable: true,
        labelField: 'trans',
        multiple: true,
        params: { page: 1, pageSize: 1000 },
        placeholder: '请选择部门',
        resultField: 'data.data',
        treeCheckable: true,
        valueField: 'id',
      },
      fieldName: 'departmentIds',
      label: '所属部门',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getUserList,
        filterable: true,
        labelField: 'nickname',
        mode: 'multiple',
        params: { page: 1, pageSize: 200 },
        placeholder: '请选择员工企微',
        resultField: 'data.data',
        valueField: 'username',
      },
      fieldName: 'wecomNames',
      label: '员工企微',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getUndertakeProductOptions,
        filterable: true,
        labelField: 'productName',
        mode: 'multiple',
        placeholder: '请选择商品名称',
        resultField: 'data.products',
        valueField: 'productId',
      },
      fieldName: 'productIds',
      label: '商品名称',
    },
    {
      component: 'RangePicker',
      componentProps: { showTime: true, valueFormat: 'YYYY-MM-DD HH:mm:ss' },
      fieldName: 'updateTimeRange',
      label: '更新时间',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: statusOptions,
        placeholder: '请选择状态',
      },
      fieldName: 'status',
      label: '客户状态',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

/** 列字段 → AIP order_by 字段路径。 */
const sortFieldMap: Record<string, string> = {
  createTime: 'create_time',
  updateTime: 'update_time',
};

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

const gridOptions: VxeGridProps<UndertakeConfig> = {
  columns: [
    {
      field: 'wecomUserid',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 110,
      title: '企微ID',
    },
    {
      field: 'wecomName',
      slots: {
        default: ({ row }) => avatarCell(row.wecomName, row.wecomAvatar),
      },
      title: '员工企微',
      width: 120,
    },
    {
      field: 'departmentName',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 110,
      title: '所属部门',
    },
    {
      field: 'employeeName',
      slots: {
        default: ({ row }) => avatarCell(row.employeeName, row.employeeAvatar),
      },
      title: '员工姓名',
      width: 120,
    },
    {
      field: 'effectiveType',
      minWidth: 180,
      slots: {
        default: ({ row }) => h('span', {}, effectiveText(row)),
      },
      title: '有效时间',
    },
    {
      field: 'products',
      minWidth: 200,
      slots: {
        default: ({ row }) =>
          h(
            'div',
            { class: 'flex flex-col items-start gap-1' },
            (row.products ?? []).map((product) =>
              h('div', { key: product.productId, class: 'flex items-start' }, [
                h('span', {}, `${product.productName} (`),
                h('span', { class: 'text-green-600' }, product.assignedCount),
                h('span', {}, '/'),
                h('span', { class: 'text-red-600' }, product.limitCount),
                h('span', {}, ')'),
              ]),
            ),
          ),
      },
      title: '承接商品',
    },
    {
      field: 'status',
      slots: {
        default: ({ row }) =>
          h('span', { class: statusClass(row) }, statusText(row)),
      },
      title: '状态',
      width: 100,
    },
    {
      field: 'updateTime',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      sortable: true,
      title: '更新时间',
      width: 150,
    },
  ],
  // 承接商品列按行展示多个商品，关闭全局单行省略让行高随内容撑开。
  showOverflow: false,
  // 排序交回后端（AIP-132 order_by），不做本地排序。
  sortConfig: { remote: true },
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    layouts: ['PrevPage', 'NextPage', 'Total'],
    pageSize: 20,
  },
  proxyConfig: {
    // 表头排序变化时重新请求后端（配合 sortConfig.remote）。
    sort: true,
    ajax: {
      query: async ({ page, sort }, formValues) => {
        if (page.currentPage === 1) {
          pageTokens.value = [''];
        }
        const token = pageTokens.value[page.currentPage - 1] ?? '';
        const values = (formValues ?? {}) as Record<string, any>;

        const parts: string[] = [];
        const inputUserid =
          typeof values.wecomUserid === 'string'
            ? values.wecomUserid.trim()
            : '';
        if (inputUserid) parts.push(`wecom_userid:${quote(inputUserid)}`);
        parts.push(
          orEquals('wecom_userid', values.wecomNames ?? []),
          orEquals('department_id', (values.departmentIds ?? []).map(Number)),
        );
        if (typeof values.status === 'number') {
          parts.push(`status = ${values.status}`);
        }

        const [updateStart, updateEnd] = Array.isArray(values.updateTimeRange)
          ? (values.updateTimeRange as string[])
          : [];
        if (updateStart) {
          parts.push(`update_time >= ${quote(toRfc3339(updateStart))}`);
        }
        if (updateEnd) {
          parts.push(`update_time <= ${quote(toRfc3339(updateEnd))}`);
        }

        const orderField = sort?.field
          ? (sortFieldMap[sort.field] ?? sort.field)
          : 'update_time';
        const orderBy = `${orderField} ${sort?.order === 'asc' ? 'asc' : 'desc'}`;

        const res = await getUndertakeConfigList({
          filter: andFilter(parts) || undefined,
          order_by: orderBy,
          page_size: page.pageSize,
          page_token: token || undefined,
          product_ids: joinIds(values.productIds as Array<number | string>),
        });

        const payload = res.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.undertakeConfigs, total: payload.totalSize };
      },
    },
  },
};

const [Grid] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
</script>

<template>
  <Page auto-content-height>
    <Grid />
  </Page>
</template>
