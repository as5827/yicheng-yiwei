<script setup lang="ts">
withDefaults(defineProps<{ text?: string; hint?: string; action?: string }>(), {
  text: '这里还没有内容',
  hint: '',
  action: ''
})
defineEmits<{ (e: 'action'): void }>()
</script>

<template>
  <div class="empty">
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">
      <path d="M8 18h30v18a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V18z" />
      <path d="M8 18l4-8h22l4 8" />
      <path d="M17 18v6h12v-6" />
    </svg>
    <p class="empty__text">{{ text }}</p>
    <p v-if="hint" class="empty__hint">{{ hint }}</p>
    <button v-if="action" class="empty__btn" @click="$emit('action')">{{ action }}</button>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 20px;
  color: var(--ink-3);
}
.empty__text {
  font-size: 13px;
  color: var(--ink-2);
}
.empty__hint {
  font-size: 11px;
  text-align: center;
  line-height: 1.6;
}
.empty__btn {
  margin-top: 6px;
  padding: 7px 16px;
  border-radius: 999px;
  border: 1px solid var(--clay);
  color: var(--clay);
  font-size: 12px;
  font-weight: 600;
}
</style>
