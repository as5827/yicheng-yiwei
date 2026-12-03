import { Injectable } from '@nestjs/common'
import { ApiError, ERR } from '../../common/api-error'
import {
  articles,
  attractions,
  categories,
  routes,
  type Article,
  type Category
} from '../../data/seed'

export interface ArticleListItem {
  id: string
  title: string
  tag: string
  categoryId: string
  cityId: number | null
  excerpt: string
  minutes: number
  illo: Article['illo']
  tone: Article['tone']
  mark: string
  publishedAt: string
  collections: number
}

export interface ListQuery {
  page?: number
  pageSize?: number
  cityId?: number
  categoryId?: string
  keyword?: string
}

export function toListItem(a: Article): ArticleListItem {
  const { id, title, tag, categoryId, cityId, excerpt, minutes, illo, tone, mark, publishedAt, collections } = a
  return { id, title, tag, categoryId, cityId, excerpt, minutes, illo, tone, mark, publishedAt, collections }
}

const PAGE_MAX = 50

@Injectable()
export class CulturesService {
  categories(): Category[] {
    return categories
  }

  list(q: ListQuery) {
    const page = Math.max(1, Number(q.page) || 1)
    const pageSize = Math.min(PAGE_MAX, Math.max(1, Number(q.pageSize) || 20))

    let rows = articles.slice()

    // 城市范围：省级通用（cityId 为空）或当前城市
    if (q.cityId !== undefined && q.cityId !== null) {
      rows = rows.filter((a) => a.cityId === null || a.cityId === q.cityId)
    }
    if (q.categoryId) {
      rows = rows.filter((a) => a.categoryId === q.categoryId)
    }
    if (q.keyword) {
      const k = q.keyword.trim()
      if (k) rows = rows.filter((a) => (a.title + a.excerpt + a.tag).includes(k))
    }

    rows.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))
    const total = rows.length
    const start = (page - 1) * pageSize
    return {
      page,
      pageSize,
      total,
      list: rows.slice(start, start + pageSize).map(toListItem)
    }
  }

  detail(id: string): Article {
    const hit = articles.find((a) => a.id === id)
    if (!hit) throw new ApiError(ERR.NOT_FOUND, '内容不存在或已下线')
    return hit
  }

  /** 首页统计：按当前城市可见的内容量 */
  overview(cityId: number) {
    return {
      articles: articles.filter((a) => a.cityId === null || a.cityId === cityId).length,
      attractions: attractions.filter((x) => x.cityId === cityId).length,
      routes: routes.filter((r) => r.cityId === cityId).length
    }
  }
}
