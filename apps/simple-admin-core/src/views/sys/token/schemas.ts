import type { VxeGridProps } from '#/adapter/vxe-table';
import type { UpdatePlatformTokenReq } from '#/api/generated/coreComponents';

import { h } from 'vue';

import { type VbenFormProps } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Switch } from 'ant-design-vue';

import { z } from '#/adapter/form';
import { updatePlatformToken } from '#/api/sys/token';

export const tableColumns: VxeGridProps = {
  columns: [
    {
      type: 'checkbox',
      width: 60,
    },

    {
      title: $t('sys.login.username'),
      field: 'username',
    },
    {
      title: 'Token',
      field: 'token',
    },
    {
      title: $t('common.source'),
      field: 'source',
    },
    {
      title: $t('sys.system.name'),
      field: 'systemId',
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
              const payload: UpdatePlatformTokenReq & { id: string } = {
                systemId: e.row.systemId ?? 0,
                id: e.row.id,
                status: newStatus,
                source: e.row.source ?? '',
                version: e.row.version,
              };
              updatePlatformToken(payload).then((result) => {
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
      title: $t('common.expiredAt'),
      field: 'expiredAt',
      formatter: 'formatDateTime',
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
      fieldName: 'username',
      label: $t('sys.login.username'),
      component: 'Input',
      rules: z.string().max(30).optional(),
    },
    {
      fieldName: 'nickname',
      label: $t('sys.user.nickname'),
      component: 'Input',
      rules: z.string().max(30).optional(),
    },
    {
      fieldName: 'email',
      label: $t('sys.login.email'),
      component: 'Input',
      rules: z.string().max(50).optional(),
    },
    {
      fieldName: 'uuid',
      label: 'UUID',
      component: 'Input',
      rules: z.string().max(30).optional(),
    },
  ],
};
