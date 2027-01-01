<template>
	<div>
		<div v-show="run.playing || run.saving" class="screen" :style="{ maxWidth: `min(100%, calc(${tall} * ${(size[0] / size[1]).toFixed(4)}))` }"><canvas ref="el" :width="size[0]" :height="size[1]" role="img" aria-label="Video preview" @click="stop()" /><span class="bar"><i :style="{ width: (run.at / total) * 100 + '%' }" /></span></div>
		<Stage v-show="!run.playing && !run.saving" :key="sel.id" ref="stage" :d="d" :phone="phone" :tall="tall" :edit="change" :undo="undo" :redo="redo">
			<canvas v-if="d.film" ref="under" class="film" :width="size[0]" :height="size[1]" aria-hidden="true" />
			<template #over><i v-if="video.safe && video.ra === '9:16'" class="safe" aria-hidden="true" /></template>
			<template #acts><button type="button" class="btn go" :disabled="!!run.saving || run.wait" :aria-busy="run.wait" @click="play(pen())"><Icon name="play" :size="17" />{{ run.wait ? 'Loading' : 'Play' }}</button><button type="button" class="btn quiet" aria-label="Change duration" @click="ui.tab = 'video'; ui.go++"><Icon name="clock" :size="16" />{{ sec(total) }} s</button></template>
		</Stage>
		<div v-if="run.saving" role="status" class="on soft">Making your video. Keep this page open.</div>
		<div v-else-if="run.playing" class="on"><button type="button" class="btn go" @click="stop()"><Icon name="pause" :size="17" />Pause</button><span class="soft">{{ Math.floor(run.at) }} of {{ sec(total) }} s</span></div>
	</div>
</template>

<script setup>
// The clip on screen, edited like a post. Pressing Play shows the whole video, moving.
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { clipDesk, ground, mirror, openVideo, play, redo, run, sec, sel, show, size, stop, total, ui, undo, video } from '../video'
import Icon from './Icon.vue'
import Stage from './Stage.vue'
defineProps({ phone: Boolean, tall: { type: String, default: '62vh' } })
const { d, change } = clipDesk
const el = ref(), under = ref(), stage = ref()
const pen = () => el.value.getContext('2d')
const film = () => nextTick(() => { if (under.value && sel.value) ground(under.value.getContext('2d'), sel.value) })
onMounted(async () => { await openVideo(); if (video.clips.length) show(sel.value.id); film() })
watch([sel, size, () => run.ready, () => run.playing], film)
watch(() => run.at, () => { if (run.saving && el.value) mirror(pen()) }, { flush: 'post' })
onBeforeUnmount(() => { if (!run.saving) stop() })
defineExpose({ stage })
</script>

<style scoped>
:deep(.under) { justify-content: center; } .screen { position: relative; margin: 0 auto; border-radius: 14px; overflow: hidden; background: #1A1024; box-shadow: 0 16px 34px -18px rgba(16,17,20,.45); } canvas { display: block; width: 100%; height: auto; } .film { position: absolute; inset: 0; height: 100%; border-radius: 14px; } .film + :deep(svg) { position: relative; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: rgba(255,255,255,.3); } .bar i { display: block; height: 100%; background: #fff; } .safe { position: absolute; left: 0; right: 0; top: 13%; bottom: 20%; border: dashed rgba(255,255,255,.75); border-width: 1.5px 0; pointer-events: none; mix-blend-mode: difference; }
.go { min-height: 40px; padding: 0 14px; } .on { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 12px; min-height: 40px; font-size: 13.5px; }
</style>
