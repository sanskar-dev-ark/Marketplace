<template>
	<span class="film" :class="{ wide: film.type === 'video' }"><canvas ref="el" :width="W" :height="H" role="img" :aria-label="`${KIND[film.type][0]}: ${film.clips.map((c) => c.d.h).join(', ')}`" /><span class="long">{{ lengthOf(film) }} s</span><span class="parts" aria-hidden="true"><i v-for="(c, i) in film.clips" :key="c.id" :style="{ flex: c.len }"><b :style="{ width: Math.min(1, Math.max(0, (at - startOf(c.id, film)) / c.len)) * 100 + '%' }" :data-n="i" /></i></span></span>
</template>

<script setup>
// A video that was just made, playing by itself for as long as it is on screen. It stands still for those who asked for less motion.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { KIND } from '../create'
import { calm } from '../gesture'
import { holdOf, lengthOf, paint, run, sizeOf, startOf } from '../video'
const props = defineProps({ film: { type: Object, required: true } })
const el = ref(), at = ref(0)
const W = computed(() => sizeOf(props.film)[0] / 2), H = computed(() => sizeOf(props.film)[1] / 2)
let frame = 0, last = 0, seen = false, eye
const draw = () => { const pen = el.value?.getContext('2d'); if (!pen) return; pen.setTransform(0.5, 0, 0, 0.5, 0, 0); paint(pen, at.value, props.film) }
const step = (now) => {
	frame = requestAnimationFrame(step)
	if (now - last < 32) return // 30 pictures a second are enough for a small one
	at.value = (at.value + Math.min(0.1, (now - last) / 1000)) % lengthOf(props.film)
	last = now
	draw()
}
const go = () => { cancelAnimationFrame(frame); if (seen && !calm()) { last = performance.now(); frame = requestAnimationFrame(step) } }
onMounted(() => {
	const cover = props.film.clips.find((c) => c.id === props.film.cover)
	at.value = startOf(cover.id, props.film) + holdOf(cover)
	draw()
	eye = new IntersectionObserver(([x]) => { seen = x.isIntersecting; go() }, { threshold: 0.25 })
	eye.observe(el.value)
})
watch(() => run.ready, draw)
onBeforeUnmount(() => { cancelAnimationFrame(frame); eye?.disconnect() })
</script>

<style scoped>
.film { position: relative; display: block; overflow: hidden; border-radius: 18px; background: #1A1024; box-shadow: 0 0 0 1px rgba(16,17,20,.08), 0 14px 26px -18px rgba(11,31,107,.65); } canvas { display: block; width: 100%; height: auto; }
.long { position: absolute; right: 8px; bottom: 8px; padding: 2px 8px; border-radius: 99px; background: rgba(10,14,34,.72); color: #fff; font-size: 13px; font-weight: 600; }
.parts { position: absolute; left: 10px; right: 10px; top: 9px; display: flex; gap: 4px; } i { height: 3px; border-radius: 9px; background: rgba(10,14,34,.32); box-shadow: 0 0 0 .5px rgba(255,255,255,.45); overflow: hidden; } .parts b { display: block; height: 100%; border-radius: 9px; background: #fff; }
</style>
