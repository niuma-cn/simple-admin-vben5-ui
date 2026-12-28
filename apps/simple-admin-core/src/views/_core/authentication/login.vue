<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';

import { getCaptcha } from '#/api/sys/captcha';
import { useAuthStore } from '#/store';
import { AuthenticationLogin, z } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { usePreferences } from '@vben/preferences';
import { Image } from 'ant-design-vue';
import { computed, h, onMounted, ref } from 'vue';

defineOptions({ name: 'Login' });

const authStore = useAuthStore();
const { isDark } = usePreferences();

const imgPath = ref<string>('');
const captchaId = ref<string>('');

/** 获取 Core 图片验证码 */
async function getCaptchaData() {
  try {
    const captcha = await getCaptcha();
    if (captcha.code === 0) {
      captchaId.value = captcha.data.captchaId;
      imgPath.value = captcha.data.imgPath;
    }
  } catch {
    // 验证码加载失败时保持当前页面，具体错误由请求层提示。
  }
}

onMounted(getCaptchaData);

const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      component: 'VbenInput',
      componentProps: {
        placeholder: $t('authentication.usernameTip'),
      },
      fieldName: 'username',
      label: $t('authentication.username'),
      rules: z.string().min(1, { message: $t('authentication.usernameTip') }),
      formItemClass: 'col-span-2 items-baseline',
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: $t('authentication.password'),
      },
      fieldName: 'password',
      label: $t('authentication.password'),
      rules: z.string().min(6, { message: $t('authentication.passwordTip') }),
      formItemClass: 'col-span-2 items-baseline',
    },
    {
      fieldName: 'captcha',
      label: $t('sys.login.captcha'),
      component: 'VbenInput',
      componentProps: {
        maxlength: 6,
        placeholder: $t('sys.login.smsPlaceholder'),
      },
      formItemClass: 'col-span-1 items-baseline',
      rules: z
        .string()
        .length(6, { message: $t('sys.login.captchaRequired') })
        .max(6),
    },
    {
      fieldName: 'captchaImg',
      component: h(Image),
      componentProps: {
        src: imgPath.value,
        width: 120,
        height: 40,
        preview: false,
        onClick: getCaptchaData,
        style: {
          backgroundColor: isDark.value ? '#eee' : 'transparent',
        },
      },
      formItemClass: 'col-span-1 items-baseline',
    },
  ];
});

/** 使用 Core 账号密码和图片验证码登录 */
async function handleLogin(values: any) {
  try {
    await authStore.authLogin(
      {
        password: values.password,
        username: values.username,
        captcha: values.captcha,
        captchaId: captchaId.value,
      },
      'captcha',
    );
  } catch {
    await getCaptchaData();
  }
}
</script>

<template>
  <AuthenticationLogin
    :form-schema="formSchema"
    :loading="authStore.loginLoading"
    :show-code-login="false"
    :show-forget-password="false"
    :show-qrcode-login="false"
    :show-register="false"
    :show-third-party-login="false"
    :third-party-provider-list="[]"
    @submit="handleLogin"
  />
</template>
