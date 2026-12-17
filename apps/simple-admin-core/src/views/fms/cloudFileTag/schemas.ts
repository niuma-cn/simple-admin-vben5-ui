import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UpdateCloudFileTagReq } from '#/api/generated/fileComponents';

import { h } from 'vue';

import { type VbenFormProps } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Switch } from 'ant-design-vue';

import { updateCloudFileTag } from '#/api/fms/cloudFileTag';

export const tableColumns: VxeGridProps = {
  columns: [
    {
      type: 'checkbox',
      width: 60,
    },

    {
      title: $t('fms.cloudFileTag.name'),
      field: 'name',
    },
    {
      title: $t('fms.cloudFileTag.remark'),
      field: 'remark',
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
              const payload: UpdateCloudFileTagReq & { id: number } = {
                id: e.row.id,
                status: newStatus,
                name: e.row.name ?? '',
                remark: e.row.remark,
                version: e.row.version,
              };
              updateCloudFileTag(payload).then((result) => {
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
      label: $t('fms.cloudFileTag.name'),
      component: 'Input',
    },
    {
      fieldName: 'remark',
      label: $t('fms.cloudFileTag.remark'),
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
      label: $t('fms.cloudFileTag.name'),
      component: 'Input',
    },
    {
      fieldName: 'remark',
      label: $t('fms.cloudFileTag.remark'),
      component: 'Input',
    },
    {
      fieldName: 'status',
      label: $t('fms.cloudFileTag.status'),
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
