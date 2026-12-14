#!/usr/bin/env node
/**
 * 从后端 `.api` 契约生成前端类型，作为 DTO 的唯一真源。
 *
 * 只产出 `*Components.ts`（接口/枚举），不产出请求函数：URL 与调用约定仍由
 * `src/api/<svc>/*.ts` 手写，直到调用点从 `{code,msg,data}` 迁移出去。
 *
 * 生成前对 `.api` 做一处改写：goctl 忽略 `json:",string"`，会把 `int64` 的雪花 ID
 * 生成为 `number`（丢精度），先把这类字段改成 `string` 再生成。
 *
 * 用法：
 *   node scripts/gen-api-ts.mjs          # 生成
 *   node scripts/gen-api-ts.mjs --check  # 只比对，有漂移则退出码 1
 */
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backend = resolve(process.env.ZERO_ADMIN_DIR ?? join(root, '..', 'zero-admin'));
const outRoot = join(
  root,
  'apps/simple-admin-core/src/api/generated',
);
const check = process.argv.includes('--check');

if (!existsSync(backend)) {
  const hint = `找不到后端仓库：${backend}（可用 ZERO_ADMIN_DIR 指定）`;
  // CI 里通常不并排检出后端：check 模式跳过，避免把「无法校验」当成「有漂移」。
  if (check) {
    console.log(`${hint}\n跳过 api-ts 校验（已提交的生成类型视为当前版本）。`);
    process.exit(0);
  }
  console.error(hint);
  process.exit(1);
}

try {
  execFileSync('goctl', ['--version'], { stdio: 'pipe' });
} catch {
  console.error('未找到 goctl，请先安装：go install github.com/zeromicro/go-zero/tools/goctl@latest');
  process.exit(1);
}

/** goctl 忽略 json:",string"，先把这类字段改成现成的 string。 */
function rewriteStringInt64(src) {
  return src.replace(
    /int64(\s+)`json:"([A-Za-z0-9_]+),string"`/g,
    (_m, space, name) => `string${space}\`json:"${name}"\``,
  );
}

/** 每个服务用聚合入口 `<svc>/api/<svc>.api` 生成一次，避免逐文件产出重复类型。 */
function apiEntries() {
  const entries = [];
  for (const svc of readdirSync(join(backend, 'service'))) {
    const entry = join(backend, 'service', svc, 'api', `${svc}.api`);
    if (existsSync(entry)) entries.push({ svc, entry });
  }
  return entries.sort((a, b) => a.svc.localeCompare(b.svc));
}

/** 把服务 api 目录下的 .api 树整体拷进临时目录，保持相对 import 结构不变。 */
function copyApiTree(svc, work) {
  const src = join(backend, 'service', svc, 'api');
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name !== 'desc') continue;
    const walk = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith('.api')) {
          const rel = relative(src, p);
          mkdirSync(dirname(join(work, rel)), { recursive: true });
          writeFileSync(join(work, rel), rewriteStringInt64(readFileSync(p, 'utf8')));
        }
      }
    };
    walk(join(src, entry.name));
  }
  writeFileSync(
    join(work, `${svc}.api`),
    rewriteStringInt64(readFileSync(join(src, `${svc}.api`), 'utf8')),
  );
}

function generate({ svc }) {
  const work = mkdtempSync(join(tmpdir(), 'api-ts-'));
  const out = join(work, 'out');
  try {
    copyApiTree(svc, work);
    mkdirSync(out, { recursive: true });
    execFileSync(
      'goctl',
      [
        'api',
        'ts',
        '--api',
        join(work, `${svc}.api`),
        '--dir',
        out,
        '--caller',
        'requestClient',
        '--unwrap',
      ],
      { stdio: 'pipe' },
    );

    const components = readdirSync(out).filter((f) => f.endsWith('Components.ts'));
    if (components.length !== 1) {
      throw new Error(`${svc}: 期望 1 个 *Components.ts，实际 ${components.length}`);
    }
    const header = `// 由 scripts/gen-api-ts.mjs 从 service/${svc}/api/${svc}.api 生成，请勿手改。\n`;
    return {
      svc,
      rel: `service/${svc}/api/${svc}.api`,
      content: header + readFileSync(join(out, components[0]), 'utf8'),
    };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const targets = apiEntries().map(generate);
const stale = [];

if (check) {
  for (const t of targets) {
    const p = join(outRoot, `${t.svc}Components.ts`);
    const current = existsSync(p) ? readFileSync(p, 'utf8') : null;
    if (current !== t.content) stale.push(relative(root, p));
  }
  if (stale.length > 0) {
    console.error(`生成类型与 .api 不一致，请先运行 pnpm run gen:api-ts：\n  ${stale.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`生成类型已同步（${targets.length} 个服务）`);
} else {
  rmSync(outRoot, { recursive: true, force: true });
  mkdirSync(outRoot, { recursive: true });
  for (const t of targets) {
    writeFileSync(join(outRoot, `${t.svc}Components.ts`), t.content);
  }
  console.log(`已生成 ${targets.length} 个服务的类型 -> ${relative(root, outRoot)}`);
}
