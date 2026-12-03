import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { installEmbeddedApi } from './embedded/api'
import './styles/base.scss'

// 离线安装包（APK）构建时注入 VITE_EMBEDDED=1：
// 用本地拦截器代替后端，保证装到手机上不依赖开发机。
// 正常开发/线上构建时这个条件是假的，Rollup 会把整个 embedded 分支摇掉。
if (import.meta.env.VITE_EMBEDDED === '1') {
  installEmbeddedApi()
}

createApp(App).use(createPinia()).use(router).mount('#app')
