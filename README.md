# 一城一味 · 河南地域文化小程序 Demo

一个只讲河南的城市文化导览应用。前端 Vue 3 + Vite + TypeScript，后端 NestJS + Swagger，
问答走"检索 + 引用 + 拒答"，不是直接怼给大模型。

![预览](docs/preview.png)

> 演示数据为项目自写的说明性内容，只使用可公开核对的常识性表述；真实项目接内容审核流程后再上线。

---

## 这个 Demo 想说明什么

做地方文化产品，难的从来不是把页面画好看，而是三件事：

1. **内容边界能不能落地** —— 只做河南，就不能让江南园林、徽派建筑混进插画里；
2. **城市上下文说不说得清** —— 定位城市、推荐城市、用户当前浏览的城市，是三件事；
3. **AI 敢不敢说"不知道"** —— 资料不足要拒答，答了要给得出出处。

代码里这三条都落成了具体逻辑，不是写在文档里的口号。

---

## 功能

| 模块 | 做了什么 |
| --- | --- |
| 首页 | 当前城市的统计、分类筛选、今日一味、城中事列表（全部走接口） |
| 城市导览 | 郑州／驻马店切换、城市简介、景点、半日路线时间轴 |
| 问牌牌 | 检索作答 + 「依据 N 条」来源卡片；资料不足拒答；跨省提问拒答；限流提示 |
| 我的 | 收藏、浏览记录（写入后端，刷新还在）、本会话问答历史 |
| 文章详情 | 图文正文、引文、小提示、收藏落库、相关推荐、问 AI 这段 |

交互上还做了：骨架屏、空态、错误态（带业务码与 traceId）、Toast、底部面板（选城市／看收藏）、
城市上下文的本地持久化。

---

## 技术栈

**前端**：Vue 3（`<script setup>`）+ Vite 5 + TypeScript + Vue Router（hash）+ Pinia + SCSS 设计令牌
**后端**：NestJS 10 + class-validator + Swagger（`/docs`）+ 统一响应包与异常过滤器
**存储**：演示用 JSON 文件（`api/.data/store.json`），内容数据在 `api/src/data/seed.ts`

前端一个像素都没用第三方组件库/图标库/图库素材，插画与图标是手写 SVG；字体只声明字体栈，
首选 Noto Sans SC / Noto Serif SC（SIL OFL 1.1）。

---

## 快速开始

```bash
npm install          # npm workspaces，一次装完 api + web
npm run dev          # 同时起 api(3001) 和 web(5177)
```

- 前端：http://127.0.0.1:5177
- 接口文档：http://127.0.0.1:3001/docs
- 健康检查：http://127.0.0.1:3001/api/v1/health

> Node ≥ 18。安装如果卡住，仓库根的 `.npmrc` 已把 registry 指向 npmmirror 镜像，网络可直连时删掉即可。

单独跑：

```bash
npm run dev:api      # 只起后端
npm run dev:web      # 只起前端（需要后端在 3001）
npm run build        # 两端都编译
```

---

## 目录结构

```
ycyw/
├─ api/                      NestJS 服务端
│  └─ src/
│     ├─ main.ts             全局前缀 /api/v1、校验管道、Swagger、CORS
│     ├─ common/             统一响应包、异常过滤器、业务码、限流
│     ├─ data/               seed.ts（内容）+ store.ts（收藏与历史落盘）
│     └─ modules/
│        ├─ cities/          城市、景点、路线、定位解析
│        ├─ cultures/        分类、列表、详情、统计
│        ├─ ai/              检索式问答
│        └─ users/           游客身份、收藏、浏览记录
├─ web/                      Vue 3 前端
│  └─ src/
│     ├─ services/           http 客户端 + 四个业务域的接口封装 + 类型
│     ├─ stores/             city（城市上下文）/ ask（会话）/ user（收藏历史）
│     ├─ views/              五屏
│     ├─ components/         SIcon / Illo（手绘 SVG）/ 三态 / 底部面板 / Toast
│     └─ styles/             tokens.scss + base.scss
├─ docs/preview.png
└─ scripts/make-preview.py   预览图生成脚本
```

---

## API 一览

所有接口统一返回：

```json
{ "code": 0, "message": "ok", "data": {}, "traceId": "8f3c2a" }
```

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/v1/health` | 健康检查 |
| GET | `/api/v1/cities` | 城市列表 |
| GET | `/api/v1/cities/:id/spots` | 城市下的景点与路线 |
| POST | `/api/v1/location/resolve-city` | 坐标 → 城市；省外返回 `resolved=false` |
| GET | `/api/v1/categories` | 文化分类 |
| GET | `/api/v1/cultures` | 列表：`cityId` / `categoryId` / `keyword` / 分页 |
| GET | `/api/v1/cultures/:id` | 详情 |
| GET | `/api/v1/overview?cityId=` | 首页统计 |
| POST | `/api/v1/ai/chat` | 问答：返回答案、来源、`state` |
| GET | `/api/v1/users/me` | 当前用户（演示恒为游客） |
| GET/POST | `/api/v1/collections` | 收藏列表 / 收藏 |
| DELETE | `/api/v1/collections/:articleId` | 取消收藏 |
| GET/POST/DELETE | `/api/v1/users/me/history` | 浏览记录 |

业务码：`40101` 未登录、`40301` 无权限、`40401` 不存在、`42201` 参数错误、`42901` 限流、`50001` 服务端异常。
HTTP 状态码跟着业务码族走，前端只按 `code` 做兜底。

---

## 三个关键设计

### 1. 城市上下文：四个字段，四条规则

定位城市、推荐城市、浏览城市必须分开存，否则会出现"在郑州定位、手动切到驻马店、刷新又跳回郑州"。

```ts
locationCityId      // 定位识别到的
recommendedCityId   // 系统推荐的
currentCityId       // 用户当前浏览的
selectionSource     // 'location' | 'manual' | 'default'
```

1. 定位成功只更新 `locationCityId` 与 `recommendedCityId`；
2. 仅当来源是 `default` 时，定位结果才顺带更新 `currentCityId`；
3. 手动选城只改 `currentCityId`，来源置 `manual`；
4. 只有点「使用推荐城市」才把推荐城市写回浏览城市。

### 2. 问答三态

| state | 触发 | 界面 |
| --- | --- | --- |
| `ok` | 命中知识片段 | 正常气泡 + 「依据 N 条」来源卡片 |
| `low` | 一个都没命中 | 灰底虚线气泡 +「资料不足，未作答」 |
| `offscope` | 命中跨省关键词 | 麦黄底气泡 +「超出河南范围，已拒绝」 |

检索先按城市过滤（`city_id IS NULL` 省级通用 ∪ 当前城市），再按关键词打分 —— 演示里是关键词，
真实项目换成 Embedding + pgvector 召回，接口形状不变。

### 3. 限流与降级

`/ai/chat` 单用户 60 秒内超过 5 次返回 `42901`，前端 Toast 提示并保留输入内容。
业务错误一律走同一套响应包，`traceId` 可从响应头 `x-trace-id` 对照日志。

---

## 打包成 APK（手机预览）

`web/android/` 是 Capacitor 生成的 Android 工程。APK 走**离线演示模式**：
构建时用 `--mode apk` 注入 `VITE_EMBEDDED=1`，接口由 `web/src/embedded/api.ts` 在 WebView 内拦截，
**装到手机上不依赖电脑、也不依赖后端**，数据全部打包在应用里（「我的」页会显示"离线演示包"）。

```bash
cd web
npm run build:apk                       # vite build --mode apk && cap sync android
cd android && ./gradlew assembleDebug   # 产物：app/build/outputs/apk/debug/app-debug.apk
```

一条命令：

```bash
npm run apk --workspace @ycyw/web       # build + sync + assembleDebug（Windows 用 gradlew.bat）
```

前置条件与注意：

- JDK 17+、Android SDK（platform 35、build-tools 35 或 34）
- `web/android/local.properties` 写 `sdk.dir=<SDK 路径>`（已 gitignore）
- Gradle 8.11.1 由 wrapper 自动下载；国内网络慢可用 `scripts/gradle-mirror.init.gradle`
  走阿里云镜像：`gradlew -I ../../scripts/gradle-mirror.init.gradle assembleDebug`
- 演示包是 debug 签名，手机上需要允许"安装未知来源应用"
- 离线壳只用于演示；正式版请去掉 `web/src/embedded/` 并让 APK 指向线上接口

当前构建出来的包：`一城一味-demo-v0.2.0.apk`（约 4 MB，minSdk 23 / targetSdk 35）

---

## 已知限制

- **没有登录**：用前端本地生成的 `x-guest-id` 区分游客，真实项目应换成平台登录态 + 服务端用户表。
- **没有真数据库**：内容在 `seed.ts`，收藏历史落 JSON 文件。换成 Prisma + PostgreSQL（向量用 pgvector）
  时，只需替换 `data/store.ts` 与各 service 的取数方式。
- **问答不是真模型**：检索是关键词打分，回答是模板拼接；换成真模型时保留 `state`/`sources` 的契约即可。
- **图片**：全部用几何 SVG，没有实拍图；接入实拍图需要逐张登记授权。

## 下一步

- [ ] Prisma + PostgreSQL + pgvector，把 `seed.ts` 迁成 migration
- [ ] 微信／支付宝登录，游客数据与服务端账号合并
- [ ] 内容后台：分类、文章、审核状态、素材授权登记
- [ ] 迁 uni-app 出小程序（视觉与令牌可复用，见 `web/README.md`）

---

## 版权

- 代码：MIT，见 [LICENSE](LICENSE)
- 字体：Noto Sans SC / Noto Serif SC，SIL Open Font License 1.1，可商用；仓库不打包字体文件
- 图形：图标与插画均为本项目手绘 SVG，未使用第三方图标库或图库素材
- 文案：项目自写
