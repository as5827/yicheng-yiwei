<script setup lang="ts">
/**
 * 极简线性图标集。全部为手绘路径，未引用任何图标库资源，
 * 因此不涉及第三方图标版权。
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ name: string; size?: number | string; sw?: number }>(),
  { size: 22, sw: 1.7 }
)

const P: Record<string, string> = {
  pin: `<path d="M12 21s6.6-6.1 6.6-10.6a6.6 6.6 0 1 0-13.2 0C5.4 14.9 12 21 12 21z"/><circle cx="12" cy="10.2" r="2.5"/>`,
  search: `<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.5 20.5"/>`,
  'chevron-down': `<path d="M6.5 9.8 12 15.2l5.5-5.4"/>`,
  'chevron-right': `<path d="M9.8 6.5 15.2 12l-5.4 5.5"/>`,
  back: `<path d="M15 4.8 7.8 12 15 19.2"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  mic: `<path d="M12 4.2a2.9 2.9 0 0 1 2.9 2.9v4.6a2.9 2.9 0 0 1-5.8 0V7.1A2.9 2.9 0 0 1 12 4.2z"/><path d="M5.8 11.4a6.2 6.2 0 0 0 12.4 0"/><path d="M12 17.8v2.2"/>`,
  send: `<path d="M20.4 3.6 3.9 10.2l6.4 2.3 2.3 6.4 7.8-15.3z"/><path d="M10.3 12.5 15 7.4"/>`,
  bookmark: `<path d="M7 4.4h10v15.4l-5-3.4-5 3.4V4.4z"/>`,
  share: `<path d="M12 15.2V4.4"/><path d="M7.9 8.4 12 4.3l4.1 4.1"/><path d="M5 13.4v4.4a2.2 2.2 0 0 0 2.2 2.2h9.6a2.2 2.2 0 0 0 2.2-2.2v-4.4"/>`,
  history: `<circle cx="12" cy="12" r="7.8"/><path d="M12 7.9v4.3l2.9 1.7"/>`,
  settings: `<path d="M4.5 8h6M14 8h5.5"/><circle cx="12" cy="8" r="2.1"/><path d="M4.5 16h4M12 16h7.5"/><circle cx="9.9" cy="16" r="2.1"/>`,
  info: `<circle cx="12" cy="12" r="7.9"/><path d="M12 11v5"/><circle cx="12" cy="8.2" r="0.9" fill="currentColor" stroke="none"/>`,
  home: `<path d="M4.2 10.9 12 4.2l7.8 6.7v7.9a1.4 1.4 0 0 1-1.4 1.4h-3.6v-5.4h-5.6v5.4H5.6a1.4 1.4 0 0 1-1.4-1.4v-7.9z"/>`,
  city: `<path d="M3.8 20.2V9.4l5.4-3.1v13.9"/><path d="M14.6 20.2V5.2l5.6 3.6v11.4"/><path d="M3.8 20.2h16.4"/><path d="M6.6 12.2h1.2M6.6 15.4h1.2M17 11.6h1.2M17 14.8h1.2" stroke-width="1.4"/>`,
  ask: `<path d="M4.4 7.6A2.6 2.6 0 0 1 7 5h10a2.6 2.6 0 0 1 2.6 2.6v6.2A2.6 2.6 0 0 1 17 16.4h-6.3L5.9 20v-3.7a2.6 2.6 0 0 1-1.5-2.4V7.6z"/><path d="M9 10.4h6M9 13.1h3.6"/>`,
  me: `<circle cx="12" cy="8.6" r="3.4"/><path d="M4.9 19.8a7.3 7.3 0 0 1 14.2 0"/>`,
  check: `<path d="M5 12.4 10 17.4 19 6.9"/>`,
  close: `<path d="M6 6 18 18M18 6 6 18"/>`,
  spark: `<path d="M12 4.5 13.8 10.2 19.5 12 13.8 13.8 12 19.5 10.2 13.8 4.5 12 10.2 10.2z"/>`,
  'arrow-right': `<path d="M5 12h13"/><path d="M13 7.4 17.6 12 13 16.6"/>`,
  'book-open': `<path d="M12 6.6C10.4 5.3 8.2 4.7 5.4 4.9v12.2c2.8-.2 5 .4 6.6 1.7 1.6-1.3 3.8-1.9 6.6-1.7V4.9c-2.8-.2-5 .4-6.6 1.7z"/><path d="M12 6.6v12.2"/>`
}

const markup = computed(() => P[props.name] ?? '')
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="sw"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="markup"
  />
</template>
