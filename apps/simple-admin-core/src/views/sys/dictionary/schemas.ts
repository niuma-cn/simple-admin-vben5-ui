import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { DictionaryDetailInfo } from '#/api/sys/model/dictionaryDetailModel';

import { h } from 'vue';

import { $t } from '@vben/locales';

import { InputNumber, Switch } from 'ant-design-vue';

import { z } from '#/adapter/form';
import { updateDictionaryDetail } from '#/api/sys/dictionaryDetail';

export const tableColumns: VxeGridProps = {
  columns: [
    {
      title: $t('common.displayName'),
      field: 'trans',
    },
    {
      title: $t('sys.dictionary.name'),
      field: 'name',
    },
    {
      title: $t('sys.apis.group'),
      field: 'group',
    },
  ],
};

export const searchFormSchemas: VbenFormProps = {
  schema: [
    {
      fieldName: 'title',
      label: $t('common.displayName'),
      component: 'Input',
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
      defaultValue: 0,
    },
    {
      fieldName: 'title',
      label: $t('common.displayName'),
      component: 'Input',
      rules: z.string().min(1).max(50),
    },
    {
      fieldName: 'name',
      label: $t('sys.dictionary.name'),
      component: 'Input',
      rules: z.string().min(1).max(50),
      dependencies: {
        disabled: (values) => Boolean(values.id),
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'group',
      label: $t('sys.apis.group'),
      component: 'Input',
      defaultValue: 'default',
      rules: z.string().min(1).max(50),
    },
    {
      fieldName: 'desc',
      label: $t('common.description'),
      component: 'Input',
      rules: z.string().max(200).optional(),
    },
  ],
};

export const detailTableColumns: VxeGridProps<DictionaryDetailInfo> = {
  columns: [
    {
      type: 'checkbox',
      width: 60,
    },
    {
      editRender: { name: 'input' },
      title: $t('common.displayName'),
      field: 'title',
    },
    {
      editRender: { name: 'input' },
      title: $t('sys.dictionary.value'),
      field: 'value',
    },
    {
      editRender: {},
      title: $t('common.sort'),
      field: 'sort',
      slots: {
        edit: (e) => {
          return h(InputNumber, {
            modelValue: e.row.sort,
            onInput: (n) => {
              e.row.sort = Number(n);
            },
          });
        },
      },
    },
    {
      title: $t('common.status'),
      field: 'status',
      slots: {
        default: (e) =>
          h(Switch, {
            checked: e.row.status === 1,
            onClick: () => {
              const newStatus = e.row.status === 1 ? 2 : 1;
              updateDictionaryDetail({ ...e.row, status: newStatus }).then(
                () => {
                  e.row.status = newStatus;
                },
              );
            },
          }),
      },
    },
  ],
};
