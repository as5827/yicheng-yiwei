import { Injectable } from '@nestjs/common'
import { ApiError, ERR } from '../../common/api-error'
import { attractions, cities, routes, type Attraction, type City, type CityRoute } from '../../data/seed'

export interface ResolveResult {
  province: string
  cityId: number | null
  cityName: string | null
  resolved: boolean
  source: 'location'
}

/**
 * 城市与定位解析。
 * 真实项目：服务端调地图供应商的逆地理编码接口，把省市区映射到本地 cities 表，
 * 并对坐标做缓存与限流（同位置短时间内只计一次）。
 * 演示里用「与城市中心的球面距离」近似，超过阈值即认为不在省内。
 */
@Injectable()
export class CitiesService {
  list(): City[] {
    return cities.filter((c) => c.enabled)
  }

  detail(id: number): City {
    const hit = cities.find((c) => c.id === id)
    if (!hit) throw new ApiError(ERR.NOT_FOUND, '城市不存在或未开放')
    return hit
  }

  spots(id: number): { attractions: Attraction[]; route: CityRoute | null } {
    this.detail(id)
    return {
      attractions: attractions.filter((a) => a.cityId === id).sort((x, y) => x.order - y.order),
      route: routes.find((r) => r.cityId === id) ?? null
    }
  }

  resolveCity(latitude: number, longitude: number): ResolveResult {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      throw new ApiError(ERR.INVALID, '经纬度参数不合法')
    }
    let best: { city: City; d: number } | null = null
    for (const c of cities) {
      const d = Math.hypot(c.center.lat - latitude, c.center.lng - longitude)
      if (!best || d < best.d) best = { city: c, d }
    }
    if (best && best.d < 0.9) {
      return { province: '河南省', cityId: best.city.id, cityName: best.city.name, resolved: true, source: 'location' }
    }
    return { province: '河南省外', cityId: null, cityName: null, resolved: false, source: 'location' }
  }
}
