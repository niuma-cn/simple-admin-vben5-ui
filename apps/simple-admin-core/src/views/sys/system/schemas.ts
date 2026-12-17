import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UpdateSystemReq } from '#/api/generated/coreComponents';
import type { VbenFormProps } from '@vben/common-ui';

import { z } from '#/adapter/form';
import { updateSystem } from '#/api/sys/system';
import { $t } from '@vben/locales';
import { Switch } from 'ant-design-vue';
import { h } from 'vue';

export const tableColumns: VxeGridProps = {
  columns: [
    {
      title: $t('sys.system.listTitle'),
      field: 'name',
    },
    {
      title: $t('sys.role.roleValue'),
      field: 'code',
    },
    {
      title: $t('common.remark'),
      field: 'description',
    },
    {
      title: $t('sys.menu.order'),
      field: 'sort',
      width: 90,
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
              const payload: UpdateSystemReq & { id: number } = {
                id: e.row.id,
                status: newStatus,
                name: e.row.name ?? '',
                code: e.row.code ?? '',
                description: e.row.description ?? '',
                sort: e.row.sort ?? 0,
                version: e.row.version,
              };
              updateSystem(payload).then((result) => {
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
      label: $t('sys.system.listTitle'),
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
    },
    {
      fieldName: 'name',
      label: $t('sys.system.listTitle'),
      component: 'Input',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('sys.role.roleValue'),
      component: 'Input',
      rules: 'required',
      help: $t('sys.role.roleValueHelpMessage'),
    },
    {
      fieldName: 'description',
      label: $t('common.remark'),
      component: 'Input',
    },
    {
      fieldName: 'sort',
      label: $t('sys.menu.order'),
      component: 'InputNumber',
      rules: z.number().max(10_000).min(0),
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
