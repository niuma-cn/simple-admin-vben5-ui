<script lang="ts" setup>
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import type { ScrmCustomer, ScrmCustomerFollowUser } from '#/api/scrm/customer';

import { h, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Avatar, Button, message, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { GetDictionaryDetailByDictionaryName } from '#/api/sys/dictionaryDetail';
import { getUserList } from '#/api/sys/user';
import { getCustomerList } from '#/api/scrm/customer';
import { andFilter, orEquals, quote, toRfc3339 } from '#/utils/aip';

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
      fieldName: 'stageId',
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
  return (
    (users ?? [])
      .map((user) => user.name)
      .filter(Boolean)
      .join('、') || '-'
  );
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

/** 游标分页：pageTokens[n] 是第 n+1 页的 page_token。 */
const pageTokens = ref<string[]>([]);

function range(value: unknown): string[] {
  return Array.isArray(value) ? (value as string[]) : [];
}

/** 表单筛选 → AIP-160 filter 表达式。 */
function buildFilter(values: Record<string, any>) {
  const parts: string[] = [];
  const text = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';

  const name = text(values.name);
  if (name) {
    parts.push(
      `(nickname:${quote(name)} OR name:${quote(name)} OR realname:${quote(name)})`,
    );
  }
  const remark = text(values.remark);
  if (remark) {
    parts.push(`(wechat_remark:${quote(remark)} OR remark:${quote(remark)})`);
  }
  const phone = text(values.phone);
  if (phone) parts.push(`phone = ${quote(phone)}`);
  if (typeof values.stageId === 'number') {
    parts.push(`stage_id = ${values.stageId}`);
  }

  const [createStart, createEnd] = range(values.createTimeRange);
  if (createStart) {
    parts.push(`create_time >= ${quote(toRfc3339(createStart))}`);
  }
  if (createEnd) {
    parts.push(`create_time <= ${quote(toRfc3339(createEnd, true))}`);
  }

  parts.push(
    orEquals('follow_user_id', values.followUserIds ?? []),
    orEquals('assistant_user_id', values.assistantUserIds ?? []),
  );

  const addUser = text(values.wxworkAddUser);
  if (addUser) parts.push(`salesperson_name:${quote(addUser)}`);

  const [nextStart, nextEnd] = range(values.nextFollowTimeRange);
  if (nextStart) {
    parts.push(`next_follow_time >= ${quote(toRfc3339(nextStart))}`);
  }
  if (nextEnd) {
    parts.push(`next_follow_time <= ${quote(toRfc3339(nextEnd, true))}`);
  }

  return andFilter(parts);
}

const gridOptions: VxeGridProps<ScrmCustomer> = {
  columns: [
    { type: 'checkbox', width: 44 },
    {
      field: 'customerName',
      minWidth: 170,
      title: '客户',
      slots: {
        default: ({ row }) =>
          h('div', { class: 'flex items-center gap-2' }, [
            h(Avatar, { size: 24, src: row.avatar }, () =>
              (row.customerName || row.nickname || '客').slice(0, 1),
            ),
            h('span', {}, row.customerName || row.nickname || '-'),
            row.customerType === 'wechat'
              ? h(Tag, { color: 'green' }, () => '微信')
              : null,
          ]),
      },
    },
    {
      field: 'wechatRemark',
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
      field: 'stageName',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 100,
      title: '客户阶段',
    },
    {
      field: 'salespersonName',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 110,
      title: '企微添加人',
    },
    {
      field: 'followUsers',
      formatter: ({ cellValue }: { cellValue?: ScrmCustomerFollowUser[] }) =>
        followUserName(cellValue),
      minWidth: 120,
      title: '跟进人',
    },
    {
      field: 'lastFollowContent',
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
      field: 'nextFollowTime',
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
      field: 'wecomGroupChat',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 130,
      title: '所属企微群聊',
    },
    {
      field: 'tags',
      formatter: ({ cellValue }: { cellValue?: string[] }) =>
        tagText(cellValue),
      minWidth: 130,
      title: '客户标签',
    },
    {
      // 当前 SCRM 契约暂无最近接待客服字段，后续接入真实数据源时直接回填。
      field: 'lastServiceUserName',
      formatter: ({ cellValue }: { cellValue?: string }) => dash(cellValue),
      minWidth: 120,
      title: '最近接待客服',
    },
    { field: 'createTime', minWidth: 170, title: '创建时间' },
    {
      field: 'allocateTime',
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
              onClick: () =>
                message.info(
                  `客户「${row.customerName || row.nickname}」详情待实现`,
                ),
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
  pagerConfig: {
    layouts: ['PrevPage', 'NextPage', 'Total'],
    pageSize: 20,
  },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        if (page.currentPage === 1) {
          pageTokens.value = [''];
        }
        const token = pageTokens.value[page.currentPage - 1] ?? '';
        const tab = (formValues as Record<string, any>)?.tab;

        const res = await getCustomerList({
          filter:
            buildFilter((formValues ?? {}) as Record<string, any>) || undefined,
          order_by: 'create_time desc',
          page_size: page.pageSize,
          page_token: token || undefined,
          tab: tab === 'all' ? undefined : tab,
        });

        const payload = res.data;
        pageTokens.value[page.currentPage] = payload.nextPageToken || '';

        return { data: payload.customers, total: payload.totalSize };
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
