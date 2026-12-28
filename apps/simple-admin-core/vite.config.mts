import { defineConfig } from '@vben/vite-config';

const config: ReturnType<typeof defineConfig> = defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        proxy: {
          // Core 平台接口：保留 /api 前缀直接转发给 apisvr。
          '/api': {
            changeOrigin: true,
            target: 'http://127.0.0.1:7777/',
            ws: true,
          },
        },
      },
    },
  };
});

export default config;
