import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type {
  UpdateDictionaryDetailReq,
  UpdateDictionaryReq,
} from '#/api/generated/coreComponents';
import type { DictionaryDetailInfo } from '#/api/sys/model/dictionaryDetailModel';

import { h } from 'vue';

import { $t } from '@vben/locales';

import { InputNumber, Switch } from 'ant-design-vue';

import { z } from '#/adapter/form';
import { updateDictionary } from '#/api/sys/dictionary';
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
      title: $t('sys.dictionary.isPublic'),
      field: 'isPublic',
      slots: {
        default: (e) =>
          h(Switch, {
            checked: e.row.isPublic,
            onClick: () => {
              const newStatus = !e.row.isPublic;
              const payload: UpdateDictionaryReq & { id: number } = {
                id: e.row.id,
                title: e.row.title ?? '',
                name: e.row.name ?? '',
                desc: e.row.desc ?? '',
                isPublic: newStatus,
                status: e.row.status ?? 1,
                version: e.row.version,
              };
              updateDictionary(payload).then((result) => {
                if (result.code !== 0) return;
                e.row.isPublic = newStatus;
                // 服务端 version +1；本地同步，避免连续切换第二次被判冲突。
                e.row.version = (e.row.version ?? 0) + 1;
              });
            },
          }),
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
              const payload: UpdateDictionaryReq & { id: number } = {
                id: e.row.id,
                title: e.row.title ?? '',
                name: e.row.name ?? '',
                desc: e.row.desc ?? '',
                isPublic: e.row.isPublic ?? false,
                status: newStatus,
                version: e.row.version,
              };
              updateDictionary(payload).then((result) => {
                if (result.code !== 0) return;
                e.row.status = newStatus;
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
      label: $t('sys.dictionary.name'),
      component: 'Input',
      rules: z.string().max(50).optional(),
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
    },
    {
      fieldName: 'desc',
      label: $t('common.description'),
      component: 'Input',
      rules: z.string().max(200).optional(),
    },
    {
      fieldName: 'isPublic',
      label: $t('sys.dictionary.isPublic'),
      component: 'RadioButtonGroup',
      defaultValue: false,
      componentProps: {
        options: [
          { label: $t('common.yes'), value: true },
          { label: $t('common.no'), value: false },
        ],
      },
    },
    {
      fieldName: 'status',
      label: $t('common.status'),
      component: 'RadioButtonGroup',
      defaultValue: 1,
      componentProps: {
        options: [
          { label: $t('common.on'), value: 1 },
          { label: $t('common.off'), value: 2 },
        ],
      },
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
      title: $t('sys.dictionary.key'),
      field: 'key',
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
              const payload: UpdateDictionaryDetailReq & { id: number } = {
                id: e.row.id ?? 0,
                status: newStatus,
                sort: e.row.sort ?? 0,
                title: e.row.title ?? '',
                key: e.row.key ?? '',
                value: e.row.value ?? '',
                dictionaryId: e.row.dictionaryId ?? 0,
                version: e.row.version,
              };
              updateDictionaryDetail(payload).then((result) => {
                if (result.code !== 0) return;
                e.row.status = newStatus;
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
