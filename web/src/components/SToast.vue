<script setup lang="ts">
import { toastText } from '../composables/toast'
</script>

<template>
  <Transition name="toast">
    <div v-if="toastText" class="toast">{{ toastText }}</div>
  </Transition>
</template>

<style scoped>
.toast {
  position: fixed;
  left: 50%;
  bottom: 104px;
  transform: translateX(-50%);
  max-width: min(320px, calc(100vw - 48px));
  padding: 10px 16px;
  border-radius: 10px;
  background: rgba(36, 31, 26, 0.9);
  color: #fff;
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  z-index: 200;
  backdrop-filter: blur(6px);
}
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 6px);
}
</style>
