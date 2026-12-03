import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

import HomeView from './views/HomeView.vue'
import CityView from './views/CityView.vue'
import AskView from './views/AskView.vue'
import MeView from './views/MeView.vue'
import ArticleView from './views/ArticleView.vue'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/home' },
  { path: '/home', name: 'home', component: HomeView, meta: { tab: 'home' } },
  { path: '/city', name: 'city', component: CityView, meta: { tab: 'city' } },
  { path: '/ask', name: 'ask', component: AskView, meta: { tab: 'ask' } },
  { path: '/me', name: 'me', component: MeView, meta: { tab: 'me' } },
  { path: '/article/:id', name: 'article', component: ArticleView }
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})
