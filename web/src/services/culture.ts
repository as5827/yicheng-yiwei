import { http } from './http'
import type { Article, ArticleListItem, Attraction, Category, City, CityRoute, Paged, ResolveResult } from './types'

export interface ListQuery {
  page?: number
  pageSize?: number
  cityId?: number | null
  categoryId?: string
  keyword?: string
}

export const getCategories = () => http.get<Category[]>('/categories')

export const getCultures = (q: ListQuery = {}) => http.get<Paged<ArticleListItem>>('/cultures', { ...q })

export const getCulture = (id: string) => http.get<Article>(`/cultures/${id}`)

export const getOverview = (cityId: number) =>
  http.get<{ articles: number; attractions: number; routes: number }>('/overview', { cityId })

export const getCities = () => http.get<City[]>('/cities')

export const getCitySpots = (cityId: number) =>
  http.get<{ attractions: Attraction[]; route: CityRoute | null }>(`/cities/${cityId}/spots`)

export const resolveCity = (payload: { latitude: number; longitude: number; coordType: 'gcj02' | 'wgs84' }) =>
  http.post<ResolveResult>('/location/resolve-city', payload)
