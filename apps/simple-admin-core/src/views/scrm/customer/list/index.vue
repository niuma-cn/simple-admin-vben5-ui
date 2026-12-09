<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import type {
  ScrmCustomer,
  ScrmCustomerFollowUser,
} from '#/api/scrm/customer';

import { h, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Avatar, Button, message, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { GetDictionaryDetailByDictionaryName } from '#/api/sys/dictionaryDetail';
import { getUserList } from '#/api/sys/user';
import { getCustomerList } from '#/api/scrm/customer';

defineOptions({
  name: 'ScrmCustomerList',
});

/** 客户阶段下拉选项（字典 customer_stage，对齐参考系统客户阶段配置）。 */
const stageOptions = ref<{ label: string; value: number }[]>([]);

/** 跟进人/协助人下拉选项（sys 用户列表，对齐参考系统的跟进人选择）。 */
const followUserOptions = ref<{ label: string; value: number }[]>([]);

async function loadFilterOptions() {
  try {
    const res = await GetDictionaryDetailByDictionaryName({
      name: 'customer_stage',
    });
    stageOptions.value = (res.data.data ?? []).map((item) => ({
      label: item.title ?? '',
      value: Number(item.value ?? 0),
    }));
  } catch {
    stageOptions.value = [];
  }
  try {
    const res = await getUserList({ page: 1, pageSize: 200 });
    followUserOptions.value = (res.data.data ?? []).map((item) => ({
      label: item.nickname || item.username || '',
      value: Number(item.id ?? 0),
    }));
  } catch {
    followUserOptions.value = [];
  }
}

onMounted(() => {
  loadFilterOptions();
});

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'name',
      label: '客户昵称',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'remark',
      label: '客户备注',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'phone',
      label: '手机号',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: stageOptions.value,
        placeholder: '请选择',
      },
      fieldName: 'stage_id',
      label: '客户阶段',
    },
    {
      component: 'RangePicker',
      componentProps: { valueFormat: 'YYYY-MM-DD' },
      fieldName: 'createTimeRange',
      label: '创建时间',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        mode: 'multiple',
        options: followUserOptions.value,
        placeholder: '请选择',
      },
      fieldName: 'followUserIds',
      label: '跟进人',
    },
    {
      component: 'Input',
      componentProps: { allowClear: true, placeholder: '请输入' },
      fieldName: 'wxworkAddUser',
      label: '添加人',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        mode: 'multiple',
        options: followUserOptions.value,
        placeholder: '请选择',
      },
      fieldName: 'assistantUserIds',
      label: '协助人',
    },
    {
      component: 'RangePicker',
      componentProps: { valueFormat: 'YYYY-MM-DD' },
      fieldName: 'nextFollowTimeRange',
      label: '下次跟进时间',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: '全部', value: 'all' },
          { label: '我的', value: 'mine' },
          { label: '协助', value: 'assist' },
        ],
      },
      fieldName: 'tab',
      label: '分栏',
    },
  ],
  showCollapseButton: true,
  submitOnEnter: true,
};

/** 跟进人/协助人多值展示；空值统一显示 "-"。 */
function followUserName(users?: ScrmCustomerFollowUser[]) {
  return (users ?? []).map((user) => user.name).filter(Boolean).join('、') || '-';
}

/** 空字符串/空值统一显示 "-"，与参考系统列表一致。 */
function dash(value?: number | string) {
  if (value === undefined || value === null) {
    return '-';
  }
  const text = String(value).trim();
  return text === '' ? '-' : text;
}

/** 标签数组展示。 */
function tagText(tags?: string[]) {
  return tags?.length ? tags.join('、') : '-';
}

const gridOptions: VxeGridProps<ScrmCustomer> = {
  columns: [
    { type: 'checkbox', width: 44 },
    {
      field: 'name',
      minWidth: 170,
      title: '客户',
      slots: {
        default: ({ row }) =>
          h('div', { class: 'flex items-center gap-2' }, [
            h(
              Avatar,
              { size: 24, src: row.avatar },
              () => (row.name || row.nickname || '客').slice(0, 1),
            ),
            h('span', {}, row.name || row.nickname || '-'),
            row.customer_type === 'wechat'
              ? h(Tag, { color: 'green' }, () => '微信')
              : null,
          ]),
      },
    },
    {
      field: 'wechat_remark',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 120,
      title: '客户备注',
    },
    {
      field: 'username',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 140,
      title: '客户账号',
    },
    {
      field: 'stage_name',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 100,
      title: '客户阶段',
    },
    {
      field: 'salesperson_name',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 110,
      title: '企微添加人',
    },
    {
      field: 'follow_users',
      formatter: ({ cellValue }: { cellValue?: ScrmCustomerFollowUser[] }) =>
        followUserName(cellValue),
      minWidth: 120,
      title: '跟进人',
    },
    {
      field: 'last_follow_content',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 140,
      title: '跟进记录',
    },
    { field: 'phone', minWidth: 130, title: '客户手机号' },
    {
      field: 'grade',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      width: 100,
      title: '客户等级',
    },
    {
      field: 'assistant',
      formatter: ({ cellValue }: { cellValue?: ScrmCustomerFollowUser }) =>
        dash(cellValue?.name),
      minWidth: 100,
      title: '协助人',
    },
    {
      field: 'next_follow_time',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 170,
      title: '下次跟进时间',
    },
    {
      field: 'channel',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 110,
      title: '来源渠道',
    },
    {
      field: 'unionid',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 180,
      title: 'unionID',
    },
    {
      // 当前 SCRM 契约暂无企微群聊字段，后续接入真实数据源时直接回填。
      field: 'wecom_group_chat',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 130,
      title: '所属企微群聊',
    },
    {
      field: 'tags',
      formatter: ({ cellValue }: { cellValue?: string[] }) => tagText(cellValue),
      minWidth: 130,
      title: '客户标签',
    },
    {
      // 当前 SCRM 契约暂无最近接待客服字段，后续接入真实数据源时直接回填。
      field: 'last_service_user_name',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 120,
      title: '最近接待客服',
    },
    { field: 'create_time', minWidth: 170, title: '创建时间' },
    {
      field: 'allocate_time',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 170,
      title: '分配时间',
    },
    {
      field: 'remark',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 140,
      title: '备注',
    },
    {
      fixed: 'right',
      slots: {
        default: ({ row }) =>
          h(
            Button,
            {
              size: 'small',
              type: 'link',
              onClick: () => message.info(`客户「${row.name || row.nickname}」详情待实现`),
            },
            () => '详情',
          ),
      },
      title: '操作',
      width: 90,
    },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: { pageSize: 20 },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const {
          createTimeRange,
          name,
          nextFollowTimeRange,
          phone,
          remark,
          wxworkAddUser,
          ...rest
        } = formValues as Record<string, unknown>;
        const [createTimeStart, createTimeEnd] = Array.isArray(createTimeRange)
          ? (createTimeRange as string[])
          : ['', ''];
        const [nextFollowStart, nextFollowEnd] = Array.isArray(
          nextFollowTimeRange,
        )
          ? (nextFollowTimeRange as string[])
          : ['', ''];

        const res = await getCustomerList({
          limit: page.pageSize,
          page: page.currentPage,
          nickname: trim(name),
          remark: trim(remark),
          phone: trim(phone),
          create_time_start: createTimeStart || undefined,
          create_time_end: createTimeEnd || undefined,
          wxwork_add_user: trim(wxworkAddUser),
          next_follow_start: nextFollowStart || undefined,
          next_follow_end: nextFollowEnd || undefined,
          ...rest,
        });

        // SCRM 载荷是 {items,tabs,total}，归一成适配器约定的 {data,total}。
        return { data: res.data?.items ?? [], total: res.data?.total ?? 0 };
      },
    },
  },
};

function trim(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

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
