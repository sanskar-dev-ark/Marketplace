<template>
	<div ref="view" class="view"><div class="lanes" :style="{ width: wide ? wide + 'px' : '100%' }">
		<div class="strip" role="group" aria-label="Clips">
			<span v-if="video.intro" title="Opening screen" :style="{ flex: 1, background: c }" />
			<div v-for="(x, i) in video.clips" :key="x.id" class="one" :class="{ on: x === sel }" :style="{ flex: x.len }">
				<button type="button" :aria-label="`Clip ${i + 1}: ${x.d.h || 'no words'}`" :aria-pressed="x === sel" @click="choose(x)"><ClipPic :clip="x" /><small>{{ sec(x.len) }}s</small></button>
				<template v-if="x === sel && !run.playing"><i v-if="x.d.film && x.long" class="edge left" title="Drag to trim" @pointerdown="grab($event, 'begin')" /><i class="edge" title="Drag to change the length" @pointerdown="grab($event, 'end')" /></template>
			</div>
			<span v-if="video.outro" title="Closing screen" :style="{ flex: 2, background: c }" />
		</div>
		<MusicTrack @grab="grab($event, 'song')" />
		<b v-if="run.playing" class="needle" :style="{ left: (run.at / total) * 100 + '%' }" />
	</div></div>
</template>

<script setup>
// The timeline: the clips and the music under them, both drawn to the same scale, so what is under each other is seen and heard together.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { taste } from '../music'
import { brandOf } from '../store'
import { drag, run, sec, sel, show, total, ui, video } from '../video'
import ClipPic from './ClipPic.vue'
import MusicTrack from './MusicTrack.vue'
const c = computed(() => brandOf().c[0])
const view = ref(), room = ref(0), held = ref(0)
/** How wide a second is. While something is dragged it stays the same, so that it keeps up with the finger. */
const scale = computed(() => held.value || Math.max(room.value / total.value, 42 / Math.min(...video.clips.map((x) => x.len))))
const wide = computed(() => (room.value ? Math.max(held.value ? 0 : room.value, scale.value * total.value) : 0))
let eye
onMounted(() => { eye = new ResizeObserver(() => { if (view.value) room.value = view.value.clientWidth }); eye.observe(view.value) })
onBeforeUnmount(() => eye?.disconnect())
const choose = (x) => { show(x.id); ui.tab = 'clip' }
function grab(event, what) {
	if (event.button) return
	const el = event.currentTarget ?? event.target, x = event.clientX, left = view.value.scrollLeft, id = event.pointerId
	const hand = drag()
	let moved = false
	const move = (e) => {
		if (e.pointerId !== id) return
		const by = e.clientX - x
		if (!moved && Math.abs(by) < 4) return
		if (!moved) { moved = true; held.value = scale.value }
		hand[what]((what === 'song' ? -by : by + view.value.scrollLeft - left) / held.value)
	}
	const end = (e) => {
		if (e.pointerId !== id) return
		removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end)
		held.value = 0
		hand.done()
		if (!moved) return
		const swallow = (q) => { q.stopImmediatePropagation(); q.preventDefault() } // letting go is not a press
		el.addEventListener('click', swallow, true)
		setTimeout(() => el.removeEventListener('click', swallow, true), 60)
		if (what === 'song') taste(video.music)
		else show(sel.value.id)
	}
	addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end)
	if (what !== 'song') event.preventDefault()
}
// While it plays, the timeline goes along.
watch(() => run.at, (at) => { const el = view.value; if (!run.playing || !el || el.scrollWidth <= el.clientWidth) return; const x = at / total.value * el.scrollWidth; if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 40) el.scrollLeft = x - 40 })
</script>

<style scoped>
.view { overflow-x: auto; scrollbar-width: none; } .lanes { position: relative; min-width: 0; } .strip { display: flex; height: 78px; } .strip > span { border-radius: 6px; min-width: 0; margin: 3px 1px; } .one { position: relative; min-width: 0; }
button { position: relative; display: block; width: 100%; height: 100%; box-sizing: border-box; padding: 0; border: 3px solid transparent; border-width: 3px 1.5px; border-radius: 10px; background: none; cursor: pointer; } button :deep(.clip) { width: 100%; height: 100%; border-radius: 7px; } .on button { border-color: #2152F3; border-width: 3px; }
small { position: absolute; right: 4px; bottom: 4px; padding: 1px 5px; border-radius: 5px; background: #101114; color: #fff; font-size: 12px; font-weight: 500; } .on small { right: 14px; }
.one { container-type: inline-size; } @container (max-width: 66px) { .on small { display: none; } } @container (max-width: 44px) { small { right: 2px; padding: 1px 3px; font-size: 11px; } }
.edge { position: absolute; z-index: 1; right: 0; top: 0; bottom: 0; width: 12px; border-radius: 0 10px 10px 0; background: #2152F3; cursor: ew-resize; touch-action: none; } .edge.left { right: auto; left: 0; border-radius: 10px 0 0 10px; } .edge::before { content: ''; position: absolute; left: 5px; top: 50%; width: 2px; height: 20px; margin-top: -10px; border-radius: 2px; background: #fff; } .edge::after { content: ''; position: absolute; inset: 0 -9px 0 -9px; }
.needle { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; border-radius: 2px; background: #101114; box-shadow: 0 0 0 1px rgba(255,255,255,.7); pointer-events: none; }
</style>
