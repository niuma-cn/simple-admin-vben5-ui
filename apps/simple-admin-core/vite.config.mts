import { defineConfig } from '@vben/vite-config';

const config: ReturnType<typeof defineConfig> = defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        proxy: {
          '/fms-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/fms-api/, ''),
            target: 'http://localhost:9102/',
            ws: true,
          },
          '/mms-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/mms-api/, ''),
            target: 'http://localhost:9104/',
            ws: true,
          },
          // '/api': {
          //   changeOrigin: true,
          //   rewrite: (path) => path.replace(/^\/api/, ''),
          //   // mock代理目标地址
          //   target: 'http://localhost:5320/api',
          //   ws: true,
          // },
          '/sys-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/sys-api/, ''),
            // 多系统 P6 验证环境：zero-admin 本地栈在 19100（演示栈占用 9100）
            target: 'http://localhost:19100/',
            ws: true,
          },
          '/scrm-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/scrm-api/, ''),
            // SCRM 独立服务：scrm-api 端口 9110
            target: 'http://localhost:9110/',
            ws: true,
          },
          '/hr-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/hr-api/, ''),
            // HR 独立服务：hr-api 端口 9118
            target: 'http://localhost:9118/',
            ws: true,
          },
          '/oa-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/oa-api/, ''),
            // OA 独立服务：oa-api 端口 9112
            target: 'http://localhost:9112/',
            ws: true,
          },
          '/order-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/order-api/, ''),
            // 订单独立服务：order-api 端口 9116
            target: 'http://localhost:9116/',
            ws: true,
          },
          '/compliance-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/compliance-api/, ''),
            // 合规独立服务：compliance-api 端口 9114
            target: 'http://localhost:9114/',
            ws: true,
          },
          '/traffic-api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/traffic-api/, ''),
            // 流量独立服务：traffic-api 端口 9120
            target: 'http://localhost:9120/',
            ws: true,
          },
        },
      },
    },
  };
});

export default config;
