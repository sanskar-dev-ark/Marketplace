<template><div class="screen" :style="{ aspectRatio: size.join('/') }"><canvas ref="el" :width="size[0]" :height="size[1]" role="img" aria-label="Video preview" /><button type="button" :aria-label="run.playing ? 'Pause' : 'Play'" :class="{ run: run.playing }" :disabled="!!run.saving" @click="play(pen())"><Icon :name="run.playing ? 'pause' : 'play'" :size="26" /></button><span class="bar"><i :style="{ width: (run.at / total) * 100 + '%' }" /></span></div></template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { brandOf, db } from '../store'
import { openVideo, paint, play, run, show, size, stop, total, video } from '../video'
import Icon from './Icon.vue'
const el = ref()
const pen = () => el.value.getContext('2d')
const still = () => nextTick(() => { if (el.value && !run.playing) paint(pen(), run.at, true) })
onMounted(async () => { await document.fonts.ready; await openVideo(); if (video.clips.length) show(video.sel || video.clips[0].id); still() })
watch([() => db.video, () => run.at, () => run.ready, brandOf, size], still, { deep: true })
onBeforeUnmount(() => { if (!run.saving) stop() })
</script>

<style scoped>
.screen { position: relative; width: 100%; border-radius: 18px; overflow: hidden; background: #1A1024; } canvas { display: block; width: 100%; height: 100%; } button { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 60px; height: 60px; border: 0; border-radius: 99px; background: #fff; color: #101114; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: opacity .2s; } button.run { opacity: 0; } .screen:hover button.run, button.run:focus-visible { opacity: .85; } .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: rgba(255,255,255,.25); } .bar i { display: block; height: 100%; background: #fff; }
@media (hover: none) { .screen:hover button.run { opacity: 0; } }
</style>
