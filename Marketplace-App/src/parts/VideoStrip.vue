<template><div class="strip"><span v-if="video.intro" title="Opening screen" :style="{ flex: '1 1 0', background: c }" /><button v-for="(x, i) in video.clips" :key="x.id" type="button" :aria-label="`Clip ${i + 1}`" :aria-pressed="x === sel" :style="{ flex: `${x.len} 1 0`, backgroundImage: `url(${x.pic})` }" @click="show(x.id); $emit('pick')"><small>{{ x.len }}s</small></button><span v-if="video.outro" title="Closing screen" :style="{ flex: '2 1 0', background: c }" /></div></template>

<script setup>
import { computed } from 'vue'
import { brandOf } from '../store'
import { sel, show, video } from '../video'
defineEmits(['pick'])
const c = computed(() => brandOf().c[0])
</script>

<style scoped>
.strip { display: flex; gap: 3px; height: 72px; } .strip > span { min-width: 18px; border-radius: 6px; } button { position: relative; min-width: 34px; padding: 0; border: 3px solid transparent; border-radius: 9px; background: repeat-x left / auto 100% #DADCE3; background-clip: padding-box; cursor: pointer; } [aria-pressed="true"] { border-color: #2152F3; } small { position: absolute; right: 4px; bottom: 4px; padding: 1px 6px; border-radius: 5px; background: #101114; color: #fff; font-size: 13px; font-weight: 500; }
</style>
