import type { BaseDataResp } from '#/api/model/baseModel';
import type {
  GetUserInfoModel,
  LoginByEmailReq,
  LoginBySmsReq,
  LoginReq,
  LoginResp,
  SystemBrief,
} from '#/api/sys/model/userModel';

import {
  doLogout,
  getPermCode,
  getUserInfo,
  login,
  loginByEmail,
  loginBySms,
  switchSystem as switchSystemApi,
} from '#/api/sys/user';
import { $t } from '#/locales';
import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import {
  resetAllStores,
  useAccessStore,
  useTabbarStore,
  useUserStore,
} from '@vben/stores';
import { notification } from 'ant-design-vue';
import { defineStore } from 'pinia';
import { isArray } from 'remeda';
import { nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const router = useRouter();
  const isLoggingOut = ref(false);
  const loginLoading = ref(false);

  // —— 多系统会话语境（P6-a）：currentSystemId 为当前语境，systemList 为可进系统。
  // 登录/切换响应都会返回；localStorage 持久化是为了 F5 刷新后切换器仍可用
  // （/user/info 契约不含 systems，见前端契约说明 §7）。
  const SYSTEM_STORAGE_KEY = 'zero-admin-system-context';
  const currentSystemId = ref<number | undefined>(undefined);
  const systemList = ref<SystemBrief[]>([]);
  const switching = ref(false);

  function loadSystemContext() {
    try {
      const raw = localStorage.getItem(SYSTEM_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          systemId?: number;
          systems?: SystemBrief[];
        };
        currentSystemId.value = saved.systemId;
        systemList.value = saved.systems ?? [];
      }
    } catch {
      // 损坏则忽略，等待下次登录/切换重建
    }
  }

  function saveSystemContext(systemId?: number, systems?: SystemBrief[]) {
    currentSystemId.value = systemId;
    systemList.value = systems ?? [];
    try {
      localStorage.setItem(
        SYSTEM_STORAGE_KEY,
        JSON.stringify({ systemId, systems: systems ?? [] }),
      );
    } catch {
      // 存储失败不影响登录主流程
    }
  }

  loadSystemContext();

  /**
   * 异步处理登录操作
   * Asynchronously handle the login process
   * @param params 登录表单数据
   * @param loginType
   * @param onSuccess
   */
  async function authLogin(
    params: LoginByEmailReq | LoginBySmsReq | LoginReq,
    loginType: 'captcha' | 'email' | 'mobile',
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 accessToken
    let userInfo: GetUserInfoModel = {
      avatar: '',
      homePath: '',
      nickname: '',
      roleName: [],
      roles: [],
      desc: '',
      systems: [],
      userId: 0,
      username: '',
      departmentName: '',
      realName: '',
    };

    try {
      loginLoading.value = true;

      let resp: BaseDataResp<LoginResp>;

      switch (loginType) {
        case 'captcha': {
          resp = await login(params as LoginReq);
          break;
        }
        case 'email': {
          resp = await loginByEmail(params as LoginByEmailReq);
          break;
        }
        case 'mobile': {
          resp = await loginBySms(params as LoginBySmsReq);
          break;
        }
        // No default
      }

      const { data } = resp;

      // 如果成功获取到 accessToken
      if (data.token) {
        accessStore.setAccessToken(data.token);

        // 多系统：记录本会话的语境系统与可进系统（响应含新字段才写，兼容旧后端）
        if (data.systems) {
          saveSystemContext(data.systemId, data.systems);
        }

        // 获取用户信息并存储到 accessStore 中
        const [fetchUserInfoResult, accessCodes] = await Promise.all([
          fetchUserInfo(),
          getPermCode(),
        ]);

        userInfo = fetchUserInfoResult;

        accessStore.setAccessCodes(accessCodes.data.permissions);

        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else {
          onSuccess
            ? await onSuccess?.()
            : await router.push(
                userInfo?.homePath || preferences.app.defaultHomePath,
              );
        }

        if (userInfo?.nickname) {
          notification.success({
            description: `${$t('authentication.loginSuccessDesc')}:${userInfo?.nickname}`,
            duration: 3,
            message: $t('authentication.loginSuccess'),
          });
        }
      }
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  /**
   * 切换当前会话语境系统（多系统方案 P6-a）。
   * 换 token → 重拉用户信息/权限 → 重置动态路由状态 → 重导航触发路由再生成。
   * 旧 token 不被拉黑（后端语义），无需额外处理。
   */
  async function switchSystem(systemId: number) {
    if (switching.value) {
      return;
    }
    switching.value = true;
    try {
      const resp = await switchSystemApi({ systemId });
      const { data } = resp;
      if (!data.token) {
        return;
      }

      accessStore.setAccessToken(data.token);

      if (data.systems) {
        saveSystemContext(data.systemId, data.systems);
      }

      const [fetchUserInfoResult, accessCodes] = await Promise.all([
        fetchUserInfo(),
        getPermCode(),
      ]);
      accessStore.setAccessCodes(accessCodes.data.permissions);

      // 重置已生成的菜单/路由，重导航后由 guard 按新语境重新生成。
      // 注意：目标路径与当前路径相同时 vue-router 会忽略重复导航、guard 不重跑，
      // 菜单/权限不会刷新（P7 验收抓到的 bug）——此时强制真实重载页面。
      // 2026-12-02 补充：P7 修复只覆盖 fullPath 完全相等的情形；homePath='/dashboard'
      // 会重定向到 /dashboard/workbench，当用户正停留在目标记录自身或其子路由上
      // （登录落地页即如此）时，replace 的重定向终点与当前路由相同，导航被判冗余、
      // guard 不重跑，侧栏停留在已清空的空菜单（无头浏览器实测复现）。故除 fullPath
      // 相等外，目标路由记录命中当前 matched 链时也强制真实重载。
      accessStore.setIsAccessChecked(false);
      accessStore.setAccessMenus([]);
      accessStore.setAccessRoutes([]);

      // 标签页属于旧系统语境，必须一并清空：tabs 持久化在 sessionStorage，
      // 不清会让切换后的标签栏残留上一个系统的页面。等一次 nextTick 让清空结果
      // 落盘，避免下面的整页重载分支把旧标签再带回来。
      useTabbarStore().$reset();
      await nextTick();

      const targetPath =
        fetchUserInfoResult?.homePath || preferences.app.defaultHomePath;
      const resolved = router.resolve(targetPath);
      const current = router.currentRoute.value;
      const landsOnCurrent =
        current.fullPath === resolved.fullPath ||
        (resolved.name != null &&
          current.matched.some((r) => r.name === resolved.name));
      if (landsOnCurrent) {
        window.location.href = targetPath;
        return;
      }

      notification.success({
        description: $t('sys.system.switchedTo', {
          name:
            systemList.value.find((s) => s.id === data.systemId)?.name ??
            String(data.systemId),
        }),
        duration: 3,
        message: $t('sys.system.switchSuccess'),
      });

      await router.replace(targetPath);
    } finally {
      switching.value = false;
    }
  }

  async function logout(redirect: boolean = true) {
    if (isLoggingOut.value) {
      return; // 如果正在登出，直接返回，避免重复登出
    }
    isLoggingOut.value = true;
    try {
      await doLogout();
    } catch {
      // 不做任何处理
    }
    resetAllStores();
    // 多系统语境一并清理（resetAllStores 不清 localStorage）
    try {
      localStorage.removeItem(SYSTEM_STORAGE_KEY);
    } catch {
      // 忽略
    }
    accessStore.setLoginExpired(false);

    // 回登录页带上当前路由地址
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
    isLoggingOut.value = false;
  }

  async function fetchUserInfo() {
    let userInfo: GetUserInfoModel;
    const result = await getUserInfo();
    // eslint-disable-next-line prefer-const
    userInfo = result.data;
    if (
      userInfo.avatar === undefined ||
      userInfo.avatar === null ||
      userInfo.avatar === ''
    ) {
      userInfo.avatar = preferences.app.defaultAvatar;
    }
    userInfo.realName = userInfo.nickname;
    userStore.setUserInfo(userInfo as any);

    // 多系统（P7 验收修复）：/user/info 聚合了 systems，任意会话阶段（含 F5 后
    // guard 触发的 fetchUserInfo）都同步切换器数据，不再依赖 localStorage 旧值。
    if (userInfo.systems?.length) {
      saveSystemContext(currentSystemId.value ?? 1, userInfo.systems);
    }

    return userInfo;
  }

  function $reset() {
    loginLoading.value = false;
  }

  const elementPermissionList = ref<string[]>([]);

  function hasElementPermission(
    value?: string | string[],
    condition: 'AND' | 'OR' = 'OR',
  ): boolean {
    if (!value) {
      return false;
    }

    if (condition === 'OR') {
      if (isArray(value)) {
        for (const e of value) {
          if (elementPermissionList.value.includes(e)) {
            return true;
          }
        }
      } else {
        if (elementPermissionList.value.includes(value)) {
          return true;
        }
      }
    } else {
      if (isArray(value)) {
        for (const e of value) {
          if (!elementPermissionList.value.includes(e)) {
            return false;
          }
        }
      } else {
        if (elementPermissionList.value.includes(value)) {
          return true;
        }
      }
    }

    return false;
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    logout,
    isLoggingOut,
    elementPermissionList,
    hasElementPermission,
    // 多系统会话语境（P6-a）
    currentSystemId,
    systemList,
    switching,
    switchSystem,
  };
});
