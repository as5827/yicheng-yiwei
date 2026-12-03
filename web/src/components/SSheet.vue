<script setup lang="ts">
defineProps<{ open: boolean; title?: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="sheet">
        <div class="sheet__mask" @click="emit('close')" />
        <section class="sheet__panel">
          <header class="sheet__head">
            <h3 class="sheet__title">{{ title }}</h3>
            <button class="sheet__close" aria-label="关闭" @click="emit('close')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
                <path d="M6 6 18 18M18 6 6 18" />
              </svg>
            </button>
          </header>
          <div class="sheet__body scroll-y">
            <slot />
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: 0;
  z-index: 150;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.sheet__mask {
  position: absolute;
  inset: 0;
  background: rgba(36, 31, 26, 0.36);
  backdrop-filter: blur(2px);
}
.sheet__panel {
  position: relative;
  width: min(390px, 100vw);
  max-height: 74vh;
  display: flex;
  flex-direction: column;
  background: var(--paper-2);
  border-radius: 20px 20px 0 0;
  box-shadow: 0 -12px 40px rgba(58, 42, 26, 0.18);
  overflow: hidden;
}
.sheet__head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px 10px;
}
.sheet__title {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
.sheet__close {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--paper-3);
  color: var(--ink-2);
}
.sheet__body {
  padding: 0 18px 24px;
  overflow-y: auto;
}
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.22s ease;
}
.sheet-enter-active .sheet__panel,
.sheet-leave-active .sheet__panel {
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}
.sheet-enter-from .sheet__panel,
.sheet-leave-to .sheet__panel {
  transform: translateY(16px);
}
</style>
