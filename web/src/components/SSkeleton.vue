<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'card' | 'line'; height?: string }>(), {
  variant: 'card',
  height: '72px'
})
</script>

<template>
  <div v-if="variant === 'line'" class="sk-line" :style="{ height }" />
  <div v-else class="sk-card">
    <div class="sk-card__thumb" />
    <div class="sk-card__body">
      <div class="sk-bar" style="width: 38%" />
      <div class="sk-bar" style="width: 86%" />
      <div class="sk-bar" style="width: 64%" />
    </div>
  </div>
</template>

<style scoped>
.sk-card {
  display: flex;
  gap: 12px;
  padding: 13px 12px;
  background: var(--paper-2);
}
.sk-card__thumb {
  flex: none;
  width: 66px;
  height: 66px;
  border-radius: 10px;
  background: linear-gradient(90deg, #efe7d6 25%, #f6efe2 37%, #efe7d6 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.sk-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}
.sk-bar {
  height: 10px;
  border-radius: 4px;
  background: linear-gradient(90deg, #efe7d6 25%, #f6efe2 37%, #efe7d6 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.sk-line {
  border-radius: 10px;
  background: linear-gradient(90deg, #efe7d6 25%, #f6efe2 37%, #efe7d6 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
@keyframes shimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
</style>
