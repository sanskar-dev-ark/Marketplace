<template>
	<div>
		<div v-show="run.playing" class="screen" :style="{ maxWidth: `min(100%, calc(${tall} * ${(size[0] / size[1]).toFixed(4)}))` }"><canvas ref="el" :width="size[0]" :height="size[1]" role="img" aria-label="Video preview" @click="stop()" /><span class="bar"><i :style="{ width: (run.at / total) * 100 + '%' }" /></span></div>
		<Stage v-show="!run.playing" :key="sel.id" ref="stage" :d="d" :phone="phone" plain :tall="tall" :edit="change" @photo="photo" @add="ui.adding = true">
			<canvas v-if="d.film" ref="under" class="film" :width="size[0]" :height="size[1]" aria-hidden="true" />
			<template #over><i v-if="video.safe && video.type !== 'video'" class="safe" aria-hidden="true" /></template>
			<template #acts><button type="button" class="btn go" :disabled="!!run.saving" @click="play(pen())"><Icon name="play" :size="17" />Play</button><span class="soft">{{ total }} seconds</span></template>
		</Stage>
		<div v-if="run.playing" class="on"><button type="button" class="btn go" :disabled="!!run.saving" @click="stop()"><Icon name="pause" :size="17" />Pause</button><span class="soft">{{ Math.floor(run.at) }} of {{ total }} seconds</span></div>
	</div>
</template>

<script setup>
// The clip on screen, edited like a post. Pressing Play shows the whole video, moving.
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { clipDesk, ground, openVideo, play, run, sel, show, size, stop, total, video } from '../video'
import Icon from './Icon.vue'
import Stage from './Stage.vue'
defineProps({ phone: Boolean, tall: { type: String, default: '62vh' } })
const { d, change, photo, ui } = clipDesk
const el = ref(), under = ref(), stage = ref()
const pen = () => el.value.getContext('2d')
const film = () => nextTick(() => { if (under.value && sel.value) ground(under.value.getContext('2d'), sel.value) })
onMounted(async () => { await openVideo(); if (video.clips.length) show(sel.value.id); film() })
watch([sel, size, () => run.ready, () => run.playing], film)
onBeforeUnmount(() => { if (!run.saving) stop() })
defineExpose({ stage })
</script>

<style scoped>
.screen { position: relative; margin: 0 auto; border-radius: 14px; overflow: hidden; background: #1A1024; box-shadow: 0 16px 34px -18px rgba(16,17,20,.45); } canvas { display: block; width: 100%; height: auto; } .film { position: absolute; inset: 0; height: 100%; border-radius: 14px; } .film + :deep(svg) { position: relative; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: rgba(255,255,255,.3); } .bar i { display: block; height: 100%; background: #fff; } .safe { position: absolute; left: 0; right: 0; top: 13%; bottom: 20%; border: dashed rgba(255,255,255,.75); border-width: 1.5px 0; pointer-events: none; mix-blend-mode: difference; }
.go { min-height: 40px; padding: 0 14px; } .on { display: flex; align-items: center; gap: 10px; margin-top: 12px; min-height: 40px; font-size: 13.5px; }
</style>
