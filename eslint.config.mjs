import { defineConfig } from '@vben/eslint-config';

export default defineConfig([
  // 生成的 API 契约类型（scripts/gen-api-ts.mjs 产出）不参与 lint / format。
  { ignores: ['**/src/api/generated/**'] },
]);
