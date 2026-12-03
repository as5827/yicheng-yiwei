<script setup lang="ts">
/**
 * 几何线描插画。全部路径为手绘，取形于河南常见的器物与建筑轮廓
 * （彩陶瓶、戏曲脸谱、嵩山与塔、门楼、麦穗），不做写实描摹，
 * 也不引用任何图库素材，因此可安全用于商业项目。
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ name: 'vessel' | 'mask' | 'mountain' | 'gate' | 'tower' | 'grain'; tone?: string }>(),
  { tone: 'paper' }
)

const bg: Record<string, string> = {
  paper: 'var(--paper-3)',
  clay: 'var(--clay-soft)',
  celadon: 'var(--celadon-soft)',
  ochre: 'var(--ochre-soft)',
  plum: 'var(--plum-soft)'
}

const art: Record<string, string> = {
  vessel: `
    <path d="M42 17h16"/>
    <path d="M45.5 17v9M54.5 17v9"/>
    <path d="M45.5 26C37 33 31 43 31 55c0 14 8.5 26 19 26s19-12 19-26c0-12-6-22-14.5-29"/>
    <path d="M45.5 29c-7 3-10.5 8-11 13M54.5 29c7 3 10.5 8 11 13"/>
    <path d="M36 53l4.5-3.5L45 53l4.5-3.5L54 53l4.5-3.5L63 53"/>
    <path d="M36.5 65l4.5-3.5L45.5 65l4.5-3.5L54.5 65l4.5-3.5L63.5 65"/>
    <circle cx="41" cy="74" r="1.4" fill="currentColor" stroke="none"/>
    <circle cx="50" cy="74" r="1.4" fill="currentColor" stroke="none"/>
    <circle cx="59" cy="74" r="1.4" fill="currentColor" stroke="none"/>`,
  mask: `
    <path d="M50 16C33 16 26 30 26 46c0 20 11 38 24 38s24-18 24-38c0-16-7-30-24-30z"/>
    <path d="M36 37c4.5-4 10-4 14 0M50 37c4-4 9.5-4 14 0"/>
    <path d="M37.5 47c2.6-3.6 8.4-3.6 11 0-2.6 3.6-8.4 3.6-11 0z"/>
    <path d="M51.5 47c2.6-3.6 8.4-3.6 11 0-2.6 3.6-8.4 3.6-11 0z"/>
    <path d="M50 47v14M46 61h8"/>
    <path d="M43 72c3.6 3.2 10.4 3.2 14 0"/>
    <path d="M50 22v10"/>`,
  mountain: `
    <path d="M12 80h76"/>
    <path d="M14 80 36 44l14 18 14-26 22 44"/>
    <circle cx="76" cy="28" r="7"/>
    <path d="M62 80V70h13v10M64.5 70v-7h8v7M67 63v-7h3.5v7"/>
    <path d="M58.5 74h19"/>`,
  gate: `
    <path d="M18 42 50 21l32 21"/>
    <path d="M12 47h76"/>
    <path d="M21 41h58"/>
    <path d="M30 47v30M70 47v30"/>
    <path d="M30 55h40"/>
    <path d="M42 58h16v19H42z"/>
    <path d="M34 77h32M29 83h42"/>`,
  tower: `
    <path d="M50 42V27M45.5 27h9"/>
    <path d="M43 42h14v8H43z"/>
    <path d="M40 50h20v8H40z"/>
    <path d="M37 58h26v8H37z"/>
    <path d="M34 66h32v8H34z"/>
    <path d="M31 74h38v8H31z"/>
    <path d="M36 50h28M33 58h34M29 66h42"/>
    <circle cx="50" cy="37" r="1.6" fill="currentColor" stroke="none"/>`,
  grain: `
    <path d="M50 86V40"/>
    <path d="M50 46c-7 0-11-5-10-11 6-1 10 4 10 11z"/>
    <path d="M50 46c7 0 11-5 10-11-6-1-10 4-10 11z"/>
    <path d="M50 60c-7.5 0-12-5.5-11-12 6.5-1 11 4.5 11 12z"/>
    <path d="M50 60c7.5 0 12-5.5 11-12-6.5-1-11 4.5-11 12z"/>
    <path d="M50 74c-8 0-12.5-6-11.5-12.5 7-1 11.5 4.5 11.5 12.5z"/>
    <path d="M50 74c8 0 12.5-6 11.5-12.5-7-1-11.5 4.5-11.5 12.5z"/>
    <path d="M50 40 50 24M43 34l-4-9M57 34l4-9"/>`
}

const markup = computed(() => art[props.name] ?? '')
const bgc = computed(() => bg[props.tone] ?? bg.paper)
</script>

<template>
  <div class="illo" :style="{ background: bgc }">
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      v-html="markup"
    />
  </div>
</template>

<style scoped>
.illo {
  position: relative;
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: var(--ink-2);
}
.illo svg {
  width: 100%;
  height: 100%;
}
</style>
