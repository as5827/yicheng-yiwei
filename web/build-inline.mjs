/**
 * 把 dist 里的 js / css 内联进 index.html，产出一个可以直接双击打开的独立文件。
 * 原因：浏览器对 file:// 下的 <script type="module"> 有 CORS 限制，
 * 不内联的话双击 index.html 会白屏。
 *
 * 注意两点（都是踩过的坑）：
 * 1) 替换串必须用函数形式，否则压缩代码里的 $& / $' 会被当成替换模式，
 *    把原始 <script> 标签插进 JS 里，页面直接显示一堆代码；
 * 2) 内联后的 <script> 是普通脚本，会同步执行；放在 <head> 里执行时 <body> 还没解析，
 *    #app 不存在，Vue 挂载会静默失败，所以必须挪到 </body> 之前。
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const dist = join(root, 'dist')
const assetsDir = join(dist, 'assets')

let html = readFileSync(join(dist, 'index.html'), 'utf8')
const files = readdirSync(assetsDir)
const js = files.find((f) => f.endsWith('.js'))
const css = files.find((f) => f.endsWith('.css'))

const cssText = css ? readFileSync(join(assetsDir, css), 'utf8') : ''
const jsText = readFileSync(join(assetsDir, js), 'utf8').replace(/<\/script>/g, '<\\/script>')

html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/g, () => `<style>${cssText}</style>`)
html = html.replace(/<script[^>]+src="[^"]+"[^>]*><\/script>/g, '')
html = html.replace('</body>', () => `<script>${jsText}</script>\n  </body>`)

writeFileSync(join(dist, 'index.html'), html)
writeFileSync(join(dist, 'standalone.html'), html)

const kb = (n) => Math.round(readFileSync(n).length / 1024)
console.log('inlined -> dist/standalone.html', kb(join(dist, 'standalone.html')) + 'KB')
console.log('提示：单文件在 file:// 下没有后端，接口会失败；本地联调请用 npm run dev。')
