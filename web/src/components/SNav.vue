<script setup lang="ts">
import { useRouter } from 'vue-router'
import SIcon from './SIcon.vue'

withDefaults(defineProps<{ title?: string; back?: boolean; sticky?: boolean }>(), {
  title: '',
  back: false,
  sticky: true
})

const router = useRouter()
const goBack = () => (window.history.length > 1 ? router.back() : router.push('/home'))
</script>

<template>
  <header class="nav" :class="{ 'nav--sticky': sticky }">
    <button v-if="back" class="nav__btn" aria-label="返回" @click="goBack">
      <SIcon name="back" :size="20" :sw="1.9" />
    </button>
    <span v-else class="nav__pad" />

    <h1 v-if="title" class="nav__title">{{ title }}</h1>
    <div v-else class="nav__mid">
      <slot />
    </div>

    <div class="nav__right">
      <slot name="right" />
    </div>
  </header>
</template>

<style scoped>
.nav {
  display: grid;
  grid-template-columns: 40px 1fr auto;
  align-items: center;
  gap: 8px;
  height: 50px;
  padding: 0 12px 0 8px;
  background: rgba(247, 242, 231, 0.92);
  backdrop-filter: blur(10px);
  z-index: 20;
}
.nav--sticky {
  position: sticky;
  top: 0;
}
.nav__btn {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--ink);
}
.nav__btn:active {
  background: rgba(0, 0, 0, 0.05);
}
.nav__pad {
  display: block;
}
.nav__mid {
  min-width: 0;
}
.nav__title {
  font-family: var(--font-serif);
  font-size: 16.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-align: center;
}
.nav__right {
  display: flex;
  align-items: center;
  gap: 6px;
}
</style>
