import { http } from './http'
import type { ArticleListItem, HistoryItem, Me } from './types'

export const getMe = () => http.get<Me>('/users/me')

export const listCollections = () => http.get<ArticleListItem[]>('/collections')

export const toggleCollection = (articleId: string, on: boolean) =>
  on
    ? http.post<{ collected: boolean; total: number }>('/collections', { articleId })
    : http.del<{ collected: boolean; total: number }>(`/collections/${articleId}`)

export const listHistory = () => http.get<HistoryItem[]>('/users/me/history')

export const recordView = (articleId: string) => http.post<{ ok: boolean }>('/users/me/history', { articleId })

export const clearHistory = () => http.del<{ ok: boolean }>('/users/me/history')
