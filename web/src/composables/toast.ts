import { ref } from 'vue'

/** 极简 toast：全局一个，2.2 秒后自动消失 */
export const toastText = ref('')
let timer: number | undefined

export function toast(msg: string) {
  toastText.value = msg
  if (timer) window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    toastText.value = ''
  }, 2200)
}
