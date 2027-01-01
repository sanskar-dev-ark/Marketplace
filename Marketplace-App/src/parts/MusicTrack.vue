<template>
	<button v-if="video.music" type="button" class="track" :aria-pressed="ui.tab === 'music'" :aria-label="`Music: ${video.music.name}`" @click="edit" @pointerdown="$emit('grab', $event)"><canvas ref="el" aria-hidden="true" /><i v-for="x in cuts" :key="x" :style="{ left: x + '%' }" /><span><Icon name="music" :size="14" />{{ video.music.name }}</span></button>
	<button v-else type="button" class="track empty-track" @click="edit"><Icon name="music" :size="15" />Add music</button>
</template>

<script setup>
// The music under the clips: how loud it is from the beginning of the video to its end.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { heightsOf, soundOf } from '../music'
import { startOf, total, ui, video } from '../video'
import Icon from './Icon.vue'
defineEmits(['grab'])
const el = ref()
const edit = () => { ui.tab = 'music'; ui.list = false; ui.go++ }
/** Where a clip begins. */
const cuts = computed(() => video.clips.slice(1).map((c) => startOf(c.id) / total.value * 100))
let turn = 0, eye
async function draw() {
	const m = video.music, mine = ++turn
	if (!m || !el.value) return
	const sound = await soundOf(m).catch(() => null)
	if (mine !== turn || !el.value) return
	const W = el.value.width = el.value.clientWidth * 2, H = el.value.height = el.value.clientHeight * 2, pen = el.value.getContext('2d')
	if (!sound || !W) return
	const all = heightsOf(sound), many = Math.floor(W / 6), end = total.value, fade = Math.min(2, end / 4)
	pen.fillStyle = '#7C9BFF'
	for (let i = 0; i < many; i++) {
		const t = i / many * end, at = ((m.from + t) % sound.duration) / sound.duration
		const h = Math.max(3, all[Math.min(all.length - 1, Math.floor(at * all.length))] * H * 0.86 * (0.25 + 0.75 * m.vol / 100) * (m.fade ? Math.min(1, (end - t) / fade) : 1))
		pen.beginPath(); pen.roundRect(i * 6, (H - h) / 2, 3.5, h, 2); pen.fill()
	}
}
onMounted(() => { eye = new ResizeObserver(draw); if (el.value) eye.observe(el.value) })
watch(el, (now) => { eye?.disconnect(); if (now) eye?.observe(now) })
watch(() => [video.music?.id, video.music?.vol, video.music?.from, video.music?.fade, total.value], draw, { flush: 'post' })
onBeforeUnmount(() => { turn++; eye?.disconnect() })
</script>

<style scoped>
.track { position: relative; display: block; width: 100%; height: 40px; margin-top: 6px; padding: 0; border: 0; border-radius: 9px; background: #E4EBFF; overflow: clip; color: #1B2C6B; text-align: left; cursor: grab; touch-action: pan-y; } .track:active { cursor: grabbing; } .track[aria-pressed="true"] { box-shadow: inset 0 0 0 2px #2152F3; } canvas { position: absolute; inset: 0; width: 100%; height: 100%; } i { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: #2152F3; } canvas, i { pointer-events: none; }
span { position: sticky; z-index: 1; left: 7px; margin-left: 7px; max-width: 200px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px 3px 7px; border-radius: 99px; background: #fff; font: 500 13px 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; overflow: hidden; }
.empty-track { display: flex; align-items: center; justify-content: center; gap: 6px; border: 1.5px dashed #A9B6D8; background: none; color: #1B43C9; font: 500 14px 'Geist', 'Inter', system-ui, sans-serif; } .empty-track:hover { background: #F4F7FF; }
</style>
