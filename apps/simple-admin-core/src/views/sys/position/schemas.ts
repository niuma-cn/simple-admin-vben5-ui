import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UpdatePositionReq } from '#/api/generated/coreComponents';

import { h } from 'vue';

import { $t } from '@vben/locales';

import { Switch } from 'ant-design-vue';

import { z } from '#/adapter/form';
import { updatePosition } from '#/api/sys/position';

export const tableColumns: VxeGridProps = {
  columns: [
    {
      type: 'checkbox',
      width: 60,
    },
    {
      title: $t('sys.position.name'),
      field: 'trans',
    },
    {
      title: $t('sys.position.code'),
      field: 'code',
    },
    {
      title: $t('common.remark'),
      field: 'remark',
    },
    {
      title: $t('common.sort'),
      field: 'sort',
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
              const payload: UpdatePositionReq & { id: number } = {
                id: e.row.id,
                status: newStatus,
                name: e.row.name ?? '',
                code: e.row.code ?? '',
                remark: e.row.remark ?? '',
                sort: e.row.sort ?? 0,
                version: e.row.version,
              };
              updatePosition(payload).then((result) => {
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
      label: $t('sys.position.name'),
      component: 'Input',
      rules: z.string().max(50).optional(),
    },
    {
      fieldName: 'code',
      label: $t('sys.position.code'),
      component: 'Input',
      rules: z.string().max(20).optional(),
    },
    {
      fieldName: 'remark',
      label: $t('common.remark'),
      component: 'Input',
      rules: z.string().max(200).optional(),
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
      label: $t('sys.position.name'),
      component: 'Input',
      rules: z.string().min(1).max(50),
    },
    {
      fieldName: 'code',
      label: $t('sys.position.code'),
      component: 'Input',
      rules: z.string().min(1).max(20),
    },
    {
      fieldName: 'remark',
      label: $t('common.remark'),
      component: 'Input',
      rules: z.string().max(200).optional(),
    },
    {
      fieldName: 'sort',
      label: $t('common.sort'),
      component: 'InputNumber',
      rules: z.number().max(10_000),
      defaultValue: 1,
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
