import { Injectable } from '@nestjs/common'
import { ApiError, ERR } from '../../common/api-error'
import { articles } from '../../data/seed'
import { store } from '../../data/store'
import { toListItem, type ArticleListItem } from '../cultures/cultures.service'

export interface Me {
  id: string
  nickname: string
  isGuest: boolean
}

@Injectable()
export class UsersService {
  me(guestId: string): Me {
    return { id: guestId, nickname: '游客', isGuest: true }
  }

  collections(guestId: string): ArticleListItem[] {
    const ids = store.listCollections(guestId)
    return ids
      .map((id) => articles.find((a) => a.id === id))
      .filter((a): a is (typeof articles)[number] => Boolean(a))
      .map(toListItem)
  }

  toggleCollection(guestId: string, articleId: string, on: boolean) {
    const exists = articles.some((a) => a.id === articleId)
    if (!exists) throw new ApiError(ERR.NOT_FOUND, '内容不存在或已下线')
    const ids = store.setCollected(guestId, articleId, on)
    return { collected: on, total: ids.length }
  }

  history(guestId: string) {
    return store.listHistory(guestId)
  }

  recordView(guestId: string, articleId: string) {
    const a = articles.find((x) => x.id === articleId)
    if (!a) throw new ApiError(ERR.NOT_FOUND, '内容不存在或已下线')
    store.pushHistory(guestId, { id: a.id, title: a.title, tag: a.tag, at: new Date().toISOString() })
    return { ok: true }
  }

  clearHistory(guestId: string) {
    store.clearHistory(guestId)
    return { ok: true }
  }
}
