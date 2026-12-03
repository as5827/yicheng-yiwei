import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export interface HistoryItem {
  id: string
  title: string
  tag: string
  at: string
}

interface Shape {
  collections: Record<string, string[]>
  history: Record<string, HistoryItem[]>
}

/**
 * 演示用的持久层：一个 JSON 文件。
 * 真实项目这一层换成 Prisma + PostgreSQL，接口形状保持不变即可。
 */
const DIR = join(process.cwd(), '.data')
const FILE = join(DIR, 'store.json')

let state: Shape = { collections: {}, history: {} }

function load() {
  try {
    if (!existsSync(FILE)) return
    const raw = readFileSync(FILE, 'utf8')
    const parsed = JSON.parse(raw) as Partial<Shape>
    state = {
      collections: parsed.collections ?? {},
      history: parsed.history ?? {}
    }
  } catch {
    state = { collections: {}, history: {} }
  }
}

function save() {
  try {
    if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true })
    writeFileSync(FILE, JSON.stringify(state, null, 2), 'utf8')
  } catch {
    /* 写盘失败不影响内存态，演示环境可以接受 */
  }
}

load()

export const store = {
  listCollections(guestId: string): string[] {
    return state.collections[guestId] ?? []
  },

  setCollected(guestId: string, articleId: string, on: boolean): string[] {
    const cur = new Set(state.collections[guestId] ?? [])
    if (on) cur.add(articleId)
    else cur.delete(articleId)
    state.collections[guestId] = Array.from(cur)
    save()
    return state.collections[guestId]
  },

  listHistory(guestId: string): HistoryItem[] {
    return state.history[guestId] ?? []
  },

  pushHistory(guestId: string, item: HistoryItem): HistoryItem[] {
    const rows = (state.history[guestId] ?? []).filter((h) => h.id !== item.id)
    rows.unshift(item)
    state.history[guestId] = rows.slice(0, 30)
    save()
    return state.history[guestId]
  },

  clearHistory(guestId: string): HistoryItem[] {
    state.history[guestId] = []
    save()
    return []
  }
}
