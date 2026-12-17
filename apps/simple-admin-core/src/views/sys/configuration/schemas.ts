import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UpdateConfigurationReq } from '#/api/generated/coreComponents';

import { h } from 'vue';

import { type VbenFormProps } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Switch } from 'ant-design-vue';

import { z } from '#/adapter/form';
import { updateConfiguration } from '#/api/sys/configuration';

export const tableColumns: VxeGridProps = {
  columns: [
    {
      type: 'checkbox',
      width: 60,
    },
    {
      title: $t('sys.configuration.name'),
      field: 'name',
    },
    {
      title: $t('sys.configuration.key'),
      field: 'key',
    },
    {
      title: $t('sys.configuration.category'),
      field: 'category',
    },
    {
      title: $t('sys.configuration.remark'),
      field: 'remark',
    },
    {
      title: $t('common.status'),
      field: 'state',
      slots: {
        default: (e) =>
          h(Switch, {
            checked: e.row.state,
            onClick: () => {
              const newStatus = !e.row.state;
              const payload: UpdateConfigurationReq & { id: number } = {
                id: e.row.id,
                state: newStatus,
                sort: e.row.sort ?? 0,
                name: e.row.name ?? '',
                key: e.row.key ?? '',
                value: e.row.value ?? '',
                category: e.row.category ?? '',
                remark: e.row.remark ?? '',
                version: e.row.version,
              };
              updateConfiguration(payload).then((result) => {
                if (result.code !== 0) return;
                e.row.state = newStatus;
                // 服务端 version +1；本地同步，避免连续切换第二次被判冲突。
                e.row.version = (e.row.version ?? 0) + 1;
              });
            },
          }),
      },
    },
    {
      title: $t('common.createTime'),
      field: 'createdAt',
      formatter: 'formatDateTime',
    },
  ],
};

export const searchFormSchemas: VbenFormProps = {
  schema: [
    {
      fieldName: 'name',
      label: $t('sys.configuration.name'),
      component: 'Input',
      rules: z.string().optional(),
    },
    {
      fieldName: 'key',
      label: $t('sys.configuration.key'),
      component: 'Input',
      rules: z.string().optional(),
    },
    {
      fieldName: 'category',
      label: $t('sys.configuration.category'),
      component: 'Input',
      rules: z.string().optional(),
    },
  ],
};

export const dataFormSchemas: VbenFormProps = {
  schema: [
    {
      fieldName: 'id',
      label: 'ID',
      component: 'Input',
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'name',
      label: $t('sys.configuration.name'),
      component: 'Input',
      rules: 'required',
    },
    {
      fieldName: 'key',
      label: $t('sys.configuration.key'),
      component: 'Input',
      rules: 'required',
    },
    {
      fieldName: 'value',
      label: $t('sys.configuration.value'),
      component: 'Input',
      rules: 'required',
    },
    {
      fieldName: 'category',
      label: $t('sys.configuration.category'),
      component: 'Input',
      rules: 'required',
    },
    {
      fieldName: 'remark',
      label: $t('common.remark'),
      component: 'Input',
      rules: z.string().optional(),
    },
    {
      fieldName: 'sort',
      label: $t('common.sort'),
      component: 'InputNumber',
      rules: 'required',
      defaultValue: 1,
    },
    {
      fieldName: 'state',
      label: $t('common.status'),
      component: 'RadioButtonGroup',
      defaultValue: true,
      componentProps: {
        options: [
          { label: $t('common.on'), value: true },
          { label: $t('common.off'), value: false },
        ],
      },
    },
  ],
};
