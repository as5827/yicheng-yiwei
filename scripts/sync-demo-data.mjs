/**
 * 把 api/src/data/seed.ts 同步成前端离线演示用的数据文件。
 *
 * 为什么要有这一步：
 * APK 装到手机上时访问不到开发机的 127.0.0.1:3001，为了让「装上去就能点」，
 * 离线包会把数据打进前端，并用 web/src/embedded/api.ts 里的 fetch 拦截器
 * 在本地假装成后端。真实项目里这段整个删掉即可。
 *
 * 单一数据源仍然是 api/src/data/seed.ts —— 改数据请改那边，然后跑：
 *   node scripts/sync-demo-data.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'api/src/data/seed.ts')
const outDir = join(root, 'web/src/embedded')
const out = join(outDir, 'demo-data.ts')

const body = readFileSync(src, 'utf8')
const header = `/**
 * ⚠️ 自动生成，不要手改。
 * 来源：api/src/data/seed.ts
 * 重新生成：node scripts/sync-demo-data.mjs
 * 用途：离线安装包（APK）内置的演示数据，正式版本应删除本文件。
 */

`

mkdirSync(outDir, { recursive: true })
writeFileSync(out, header + body, 'utf8')
console.log('generated', out, Math.round(body.length / 1024) + 'KB')
