<template>
	<div style="display: flex" :class="{ light }" data-swipe>
		<div aria-hidden="true" class="axis" :style="{ height: height + 'px' }"><span v-for="i in 5" :key="i" :style="{ bottom: `calc(${(i - 1) * 25}% - 9px)` }">{{ num(top * (i - 1) / 4) }}</span></div>
		<div style="flex: 1; min-width: 0; padding-right: 6px">
			<div class="plot" :style="{ height: height + 'px' }" @pointermove="over" @pointerdown="over" @pointerleave="at = -1">
				<span v-for="i in 5" :key="i" aria-hidden="true" class="rule" :style="{ bottom: (i - 1) * 25 + '%', background: light ? `rgba(255,255,255,${i === 1 ? .5 : .16})` : i === 1 ? '#B9BDC8' : '#ECEDF1' }" />
				<svg :key="path" v-fill="'draw'" role="img" :aria-label="`${name}, day by day, last 30 days`" viewBox="0 0 1000 200" preserveAspectRatio="none"><linearGradient v-if="small" :id="id" x1="0" y1="0" x2="0" y2="1"><stop offset="0" :stop-color="color" stop-opacity=".42" /><stop offset="1" :stop-color="color" stop-opacity="0" /></linearGradient><path :d="path + 'L1000 200L0 200Z'" :fill="small ? `url(#${id})` : color" :opacity="small ? 1 : .09" /><path :d="path" fill="none" :stroke="color" :stroke-width="small ? 3 : 2.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" /></svg>
				<template v-if="at >= 0"><span class="hair" :style="{ left: x(at) + '%' }" /><span class="point" :style="{ left: x(at) + '%', top: y(at) + '%' }" /><span role="status" class="tip" :style="{ left: x(at) + '%', top: y(at) + '%', transform: `translate(${at < 5 ? '0' : at > 24 ? '-100%' : '-50%'}, ${y(at) < 35 ? '14px' : 'calc(-100% - 12px)'})` }"><b>{{ num(values[at]) }}</b> {{ shortDay(days[at]) }}</span></template>
			</div>
			<div class="under" :style="{ height: small ? '54px' : '62px' }"><a v-for="p in marks" :key="p.id" :href="`/results/post?id=${p.id}`" :aria-label="`${p.title}, posted ${shortDay(p.day)}`" :style="{ left: x(days.indexOf(p.day)) + '%' }"><Design :d="p.design" square :style="{ width: (small ? 26 : 32) + 'px', borderRadius: '6px' }" />{{ small ? +p.day.slice(8) : shortDay(p.day) }}</a><span v-if="!marks.length" class="soft">{{ shortDay(days[0]) }}</span></div>
		</div>
	</div>
</template>

<script setup>
import { computed, ref, useId } from 'vue'
import { days, nice, num } from '../insights'
import { shortDay } from '../store'
import Design from './Design.vue'

const props = defineProps({ values: { type: Array, required: true }, name: String, posts: { type: Array, default: () => [] }, height: { type: Number, default: 176 }, small: Boolean, light: Boolean }) // light: on the phone's blue
const id = useId()
const color = computed(() => (props.light ? '#fff' : '#2152F3'))
const at = ref(-1)
const top = computed(() => nice(Math.max(...props.values)))
const x = (i) => (i / 29) * 100
const y = (i) => 100 - (props.values[i] / top.value) * 100
const path = computed(() => props.values.map((_, i) => { const X = x(i) * 10, Y = y(i) * 2; if (!i) return `M${X} ${Y.toFixed(1)}`; const mid = ((x(i - 1) + x(i)) * 5).toFixed(1); return `C${mid} ${(y(i - 1) * 2).toFixed(1)} ${mid} ${Y.toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}` }).join(''))
// Posts of one day would cover each other: the last one stands for the day.
const marks = computed(() => [...new Map(props.posts.map((p) => [p.day, p])).values()])
const over = (e) => { const r = e.currentTarget.getBoundingClientRect(); at.value = Math.max(0, Math.min(29, Math.round(((e.clientX - r.left) / r.width) * 29))) }
</script>

<style scoped>
.axis { flex: none; width: 46px; position: relative; font-size: 12px; color: #5A5E69; font-variant-numeric: tabular-nums; } .axis span { position: absolute; left: 0; line-height: 18px; }
.plot { position: relative; touch-action: pan-y; } .plot svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .rule { position: absolute; left: 0; right: 0; height: 1px; }
.hair, .point, .tip { position: absolute; pointer-events: none; } .hair { top: 0; bottom: 0; width: 1px; background: #A3A8B5; } .point { width: 10px; height: 10px; margin: -7px 0 0 -7px; border: 2px solid #fff; border-radius: 99px; background: #2152F3; } .tip { z-index: 2; padding: 6px 10px; border-radius: 8px; background: #101114; color: #fff; font-size: 13px; white-space: nowrap; } .tip b { font-weight: 600; }
.under { position: relative; margin-top: 10px; font-size: 12px; } .under a { position: absolute; top: 0; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 4px; color: #5A5E69; white-space: nowrap; }
.light .axis, .light .under a, .light .under { color: #DCE6FF; } .light .hair { background: rgba(255,255,255,.6); } .light .point { background: #FFD23F; } .light .tip { background: #fff; color: #0D1533; }
</style>
