/** 与后端 api/src 中的类型保持一致。真实项目建议由 Swagger 生成，避免手写两份。 */

export type IlloName = 'vessel' | 'mask' | 'mountain' | 'gate' | 'tower' | 'grain'
export type Tone = 'clay' | 'celadon' | 'ochre' | 'plum' | 'paper'

export interface Category {
  id: string
  name: string
}

export interface ArticleListItem {
  id: string
  title: string
  tag: string
  categoryId: string
  cityId: number | null
  excerpt: string
  minutes: number
  illo: IlloName
  tone: Tone
  mark: string
  publishedAt: string
  collections: number
}

export interface Article extends ArticleListItem {
  body: string[]
  quote?: { text: string; from: string }
  tips?: string[]
  source: string
  reviewedAt: string
}

export interface Attraction {
  id: string
  cityId: number
  name: string
  brief: string
  area: string
  suggest: string
  order: number
  illo: IlloName
  tone: Tone
}

export interface RouteStop {
  time: string
  name: string
  note: string
}

export interface CityRoute {
  id: string
  cityId: number
  title: string
  duration: string
  stops: RouteStop[]
}

export interface City {
  id: number
  name: string
  subtitle: string
  intro: string
  tags: string[]
  center: { lat: number; lng: number }
  enabled: boolean
}

export interface Paged<T> {
  page: number
  pageSize: number
  total: number
  list: T[]
}

export interface ResolveResult {
  province: string
  cityId: number | null
  cityName: string | null
  resolved: boolean
  source: 'location'
}

export type AnswerState = 'ok' | 'low' | 'offscope'

export interface Source {
  id: string
  title: string
  from: string
}

export interface ChatResult {
  conversationId: string
  answer: string
  sources: Source[]
  state: AnswerState
  debug: { hits: number; ms: number }
}

export interface Me {
  id: string
  nickname: string
  isGuest: boolean
}

export interface HistoryItem {
  id: string
  title: string
  tag: string
  at: string
}
