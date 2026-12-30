<template><div class="strip" role="group" aria-label="Clips"><span v-if="video.intro" title="Opening screen" :style="{ flex: '1 0 18px', background: c }" /><button v-for="(x, i) in video.clips" :key="x.id" type="button" :aria-label="`Clip ${i + 1}: ${x.d.h || 'no words'}`" :aria-pressed="x === sel" :style="{ flex: `${x.len} 0 50px` }" @click="show(x.id); $emit('pick')"><ClipPic :clip="x" /><small>{{ x.len }}s</small></button><span v-if="video.outro" title="Closing screen" :style="{ flex: '2 0 18px', background: c }" /><button type="button" class="more" aria-label="New clip" title="New clip" @click="addScene"><Icon name="plus" bold /></button></div></template>

<script setup>
import { computed } from 'vue'
import { brandOf } from '../store'
import { addScene, sel, show, video } from '../video'
import ClipPic from './ClipPic.vue'
import Icon from './Icon.vue'
defineEmits(['pick'])
const c = computed(() => brandOf().c[0])
</script>

<style scoped>
.strip { display: flex; gap: 4px; height: 78px; overflow-x: auto; scrollbar-width: none; } .strip > span { border-radius: 6px; } button { position: relative; padding: 0; border: 3px solid transparent; border-radius: 11px; background: none; cursor: pointer; } button :deep(.clip) { width: 100%; height: 100%; border-radius: 7px; } [aria-pressed="true"] { border-color: #2152F3; } small { position: absolute; right: 4px; bottom: 4px; padding: 1px 6px; border-radius: 5px; background: #101114; color: #fff; font-size: 13px; font-weight: 500; } .more { flex: 0 0 44px; margin: 3px 0; border: 0; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; }
</style>
