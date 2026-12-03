# web · 前端

一城一味的前端：Vue 3 + Vite + TypeScript + Vue Router（hash 模式）+ Pinia。
接口地址默认 `/api/v1`，开发时由 Vite 代理到 `127.0.0.1:3001`（见 `vite.config.ts`）。

```bash
npm run dev      # http://127.0.0.1:5177，需要后端在 3001
npm run build    # 产物在 dist/
npm run inline   # 把产物内联成单个 HTML（需先 build）
```

---

## 目录

```
src/
├─ App.vue            手机外壳：状态栏 + 滚动区 + 底部 tab + Toast
├─ router.ts          hash 路由（file:// 下也能跑）
├─ services/
│  ├─ http.ts         fetch 封装：统一响应包解析、ApiError、超时、游客标识
│  ├─ culture.ts      城市 / 内容 / 统计 / 定位
│  ├─ ai.ts           问答
│  ├─ user.ts         资料 / 收藏 / 浏览
│  └─ types.ts        与后端一一对应的类型（真实项目建议由 Swagger 生成）
├─ stores/
│  ├─ city.ts         城市上下文：四个字段 + 四条规则 + 本地持久化
│  ├─ ask.ts          会话、发送状态、三种回答状态
│  └─ user.ts         游客身份、收藏、浏览记录
├─ views/             首页 / 城市导览 / 问牌牌 / 我的 / 文章详情
├─ components/        SIcon、Illo（手绘 SVG）、三态、底部面板、Toast、导航
├─ composables/       toast
└─ styles/            tokens.scss（设计令牌）、base.scss
```

---

## 设计令牌

颜色取自河南两件器物的色彩关系，属自定义色值，不引用品牌色：

| 名称 | 值 | 用途 |
| --- | --- | --- |
| 纸 | `#F7F2E7` | 页面底色 |
| 彩陶赭红 | `#A8402E` | 主色：按钮、强调、当前态 |
| 汝窑天青 | `#6E918C` | 辅色：标签、来源、提示 |
| 麦黄 | `#B9873C` | 点缀 / 拒答提示 |
| 钧紫 | `#6B4763` | 点缀 |
| 墨 | `#241F1A` | 正文 |

标题走衬线（Noto Serif SC），正文走无衬线（Noto Sans SC）；字号、间距、圆角、阴影
都在 `styles/tokens.scss` 里，换主题只改这一个文件。

---

## 两个演示用 URL 参数

正式版本请删掉：

- `?_seed=1` —— 通过接口写 3 条收藏 + 3 条浏览记录，让「我的」不为空
- `#/ask?q=<问题>&auto=1` —— 进来自动提问（截图用）

---

## 迁到 uni-app 出小程序

页面结构和令牌可以复用，改动集中在壳层：

| 现在（Web） | 换成（uni-app） |
| --- | --- |
| `router.push('/city')` | `uni.navigateTo({ url: '/pages/city/index' })` |
| `vue-router` + hash | `pages.json` 声明式路由 + 原生 `tabBar` |
| `<div>` / `<p>` / `<h1>` | `<view>` / `<text>` |
| `<input v-model>` | `<input>` + `@input` |
| px | 按 750 设计宽换算成 `rpx`（1px ≈ 2rpx） |
| `fetch` | `uni.request`（`services/http.ts` 换实现，签名不变） |
| `App.vue` 里的假状态栏 | 删掉，交给系统 |
| `localStorage` | `uni.getStorage / setStorage` |

组件（SIcon / Illo / SNav / STabBar / SSheet）都是标准 SFC，改标签名即可复用。

---

## 字体与版权

- 只声明字体栈，不打包字体文件；首选 Noto Sans SC / Noto Serif SC（SIL OFL 1.1，可商用）
- 上线前建议做字体子集化，小程序端注意主包体积
- 图标与插画为手绘 SVG，未使用第三方素材
