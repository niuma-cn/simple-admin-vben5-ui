import { oxlintConfig } from '@vben/oxlint-config';

import { defineConfig } from 'oxlint';

// 生成的 API 契约类型（scripts/gen-api-ts.mjs 产出）不参与 lint。
export default defineConfig({
  ...oxlintConfig,
  ignorePatterns: [
    ...(oxlintConfig.ignorePatterns ?? []),
    '**/src/api/generated/**',
  ],
});
