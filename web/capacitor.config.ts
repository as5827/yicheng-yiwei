import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Capacitor 配置：把 web 构建产物装进一个 Android WebView 壳里。
 *
 * webDir 指向 vite 的 dist。构建 APK 时先用 VITE_EMBEDDED=1 打包，
 * 这样接口由 web/src/embedded/api.ts 在本地拦截，装到手机上不依赖后端。
 */
const config: CapacitorConfig = {
  appId: 'cn.ycyw.demo',
  appName: '一城一味',
  webDir: 'dist',
  android: {
    // 演示包里没有远程接口，关掉混合内容
    allowMixedContent: false
  }
}

export default config
