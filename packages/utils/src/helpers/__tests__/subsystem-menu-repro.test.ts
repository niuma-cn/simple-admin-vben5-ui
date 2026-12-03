import { describe, expect, it } from 'vitest';

import { generateMenus } from '../generate-menus';
import { generateRoutesByBackend } from '../generate-routes-backend';
import oaRaw from './fixtures/oa-menu-raw.json';

// 复现「子系统切换后侧栏空白」：用 zero-admin 真实 OA 菜单（61 条，2026-12-01 导入的
// 业务菜单 + 骨架），按 apps/simple-admin-core/src/router/access.ts 的变换走完整管线。
// pageMap 置空是最严苛情形：所有页面组件都走 not-found 兜底，侧栏仍应完整生成。

const ParentIdDefault = 1_000_000;

function buildTree(items: any[]) {
  // access.ts 的逐项变换
  const mapped = items.map((val: any) => {
    const v = { ...val, meta: { ...(val.meta ?? {}) } };
    if (v.component === 'LAYOUT') {
      v.component = '';
    }
    if (v.parentId === ParentIdDefault) {
      v.parentId = null;
    }
    v.meta.hideInMenu = v.meta.hideMenu;
    v.meta.hideInTab = v.meta.hideTab;
    v.meta.hideInBreadcrumb = v.meta.hideBreadcrumb;
    v.meta.keepAlive = !v.meta.ignoreKeepAlive;
    v.meta.maxNumOfOpenTab = v.meta.dynamicLevel;
    v.meta.affixTab = v.meta.affix;
    return v;
  });
  // arrayToTree 等价实现（按 parentId 挂链，根为 null）
  const byId = new Map<number, any>();
  const roots: any[] = [];
  for (const item of mapped) {
    byId.set(item.id, item);
  }
  for (const item of mapped) {
    if (item.parentId == null || !byId.has(item.parentId)) {
      roots.push(item);
    } else {
      const parent = byId.get(item.parentId);
      parent.children = parent.children ?? [];
      parent.children.push(item);
    }
  }
  // 过滤空 path（access.ts 在建树前过滤）
  const filterEmpty = (nodes: any[]): any[] => {
    const kept = nodes.filter((n) => n.path !== '');
    kept.forEach((n) => {
      if (n.children) n.children = filterEmpty(n.children);
    });
    return kept;
  };
  const tree = filterEmpty(roots);
  // 顶级无组件 → BasicLayout
  tree.forEach((val) => {
    if (val.component === '') {
      val.component = 'BasicLayout';
    }
  });
  return tree;
}

const BasicLayout = { render: () => null } as any;

function createRouterStub() {
  return {
    addRoute: () => {},
    getRoutes: () => [],
    removeRoute: () => {},
  } as any;
}

describe('subsystem menu generation (real oa data)', () => {
  it('完整管线生成 12 个根菜单、61 条路由，不抛错、菜单非空', async () => {
    const items = (oaRaw as any).data.data;
    expect(items.length).toBe(61);

    const tree = buildTree(items);
    expect(tree.length).toBe(12);

    const msgNode = tree.find((n: any) => n.path === '/message');
    console.log('[1 buildTree] /message children =', msgNode?.children?.length, '| hideChildrenInMenu =', msgNode?.meta?.hideChildrenInMenu, '| hideMenu =', msgNode?.meta?.hideMenu);

    const routes = await generateRoutesByBackend({
      fetchMenuListAsync: async () => tree,
      layoutMap: { BasicLayout },
      pageMap: {},
    } as any);

    expect(routes.length).toBe(12);

    const msgRoute: any = routes.find((n: any) => n.path === '/message');
    console.log('[2 routes] /message children =', msgRoute?.children?.length, '| keys:', Object.keys(msgRoute ?? {}));

    const router = createRouterStub();
    const menus = generateMenus(routes as any, router as any);
    expect(menus.length).toBe(12);
    // 每个根菜单的 children 总数应与业务数据一致（消息触达 10 子等）
    console.log('[3 menus] 全部根:', menus.map((m: any) => `${m.path}(children=${m.children?.length ?? '无'},show=${m.show})`));
    const attendanceMenu = menus.find((m: any) => m.path === '/oa-process/attendance');
    console.log('[3 menus] /oa-process/attendance children =', attendanceMenu?.children?.length, '| show:', attendanceMenu?.show);
    expect(attendanceMenu?.children?.length).toBe(6);
  });
});
