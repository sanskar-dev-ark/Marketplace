<template>
	<Transition name="toast"><div v-if="toast.text" :key="toast.n" role="status" class="toast" :class="toast.tone" :style="lift"><Icon :name="ICON[toast.tone]" :size="19" bold /><span>{{ toast.text }}</span><button v-if="toast.act" type="button" @click="toast.act.go(); toast.text = ''">{{ toast.act.label }}</button><button type="button" aria-label="Close" class="x" @click="toast.text = ''">×</button></div></Transition>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { toast } from '../actions'
import { question } from '../confirm'
import Icon from './Icon.vue'
const ICON = { good: 'check', plan: 'clock', gone: 'trash', info: 'bell', bad: 'warn' }
// A question has the screen to itself: a message would cover its buttons.
watch(() => question.open, (q) => { if (q) toast.text = '' })
// Above the buttons at the bottom of a phone page, however tall they are.
const lift = ref(null)
const route = useRoute()
const measure = () => { const foot = document.querySelector('.u.q > .foot'); lift.value = foot ? { bottom: foot.offsetHeight + 12 + 'px' } : null }
watch([() => toast.n, () => route.path], () => nextTick(() => { measure(); setTimeout(measure, 120) }))
</script>

<style scoped>
.toast { position: fixed; z-index: 60; left: 50%; bottom: 28px; transform: translateX(-50%); width: max-content; max-width: min(560px, calc(100vw - 32px)); box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 6px 8px 6px 16px; border-radius: 12px; background: #101114; color: #fff; font: 500 15px/1.35 'Geist', 'Inter', system-ui, sans-serif; box-shadow: 0 14px 36px -10px rgba(16,17,20,.5); }
.toast.good { background: #067A52; } .toast.plan { background: #5A2BE0; } .toast.gone { background: #B4122E; } .toast.info { background: #1B43C9; } .toast.bad { background: #C2280F; }
button { flex: none; min-height: 36px; padding: 0 10px; border: 0; background: none; color: #fff; font: inherit; text-decoration: underline; cursor: pointer; } .x { text-decoration: none; font-size: 20px; opacity: .8; }
.toast-enter-active, .toast-leave-active { transition: opacity .2s, transform .2s; } .toast-enter-from, .toast-leave-to { opacity: 0; transform: translate(-50%, 12px); }
@media (max-width: 860px) { .toast { bottom: calc(112px + env(safe-area-inset-bottom)); } }
</style>
