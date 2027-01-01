<template><div class="frames" role="group" aria-label="Shape"><button v-for="([n, w, h, where], k) in FRAMES" :key="k" type="button" :aria-pressed="value === k" @click="$emit('pick', k)"><span class="box"><i :style="{ width: 26 * Math.min(1, w / h) + 'px', height: 26 * Math.min(1, h / w) + 'px' }" /></span><b>{{ n }}</b><small>{{ where }}</small></button></div></template>

<script setup>
// The shape of a video.
import { FRAMES } from '../script'
defineProps({ value: String })
defineEmits(['pick'])
</script>

<style scoped>
.frames { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } button { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 10px 4px; border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; color: #101114; font: 500 14px/1.3 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer; } button:hover { border-color: #8E929D; } button[aria-pressed="true"] { border-color: #2152F3; box-shadow: 0 0 0 1px #2152F3; }
.box { display: flex; align-items: center; justify-content: center; height: 28px; margin-bottom: 3px; } i { box-sizing: border-box; border: 2px solid #6B707C; border-radius: 4px; } [aria-pressed="true"] i { border-color: #2152F3; background: #EDF1FF; } b { font-weight: 500; } small { color: #5A5E69; font-size: 12px; font-weight: 400; text-align: center; }
</style>
