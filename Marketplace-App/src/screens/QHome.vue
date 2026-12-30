<template>
	<Phone>
		<template #head><a href="/brands" aria-label="Switch brand" style="flex: 1; min-width: 0; min-height: 44px; display: flex; align-items: center; gap: 10px"><BrandMark :brand="brand" :size="40" /><h1 style="flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 22px; letter-spacing: -.03em">{{ brand.name || 'New brand' }}</h1><Icon name="updown" :size="18" class="soft" /></a><Bell phone /><a href="/menu" aria-label="Your account" class="ring" style="width: 44px; height: 44px; background: #DADCE3; font-size: 15px">{{ initials(db.me.name) }}</a></template>
		<Notices />
		<div class="head" style="margin-top: 6px"><h2>Next up</h2><a href="/calendar" class="blue" style="font-size: 15px; padding: 10px 0">Calendar</a></div>
		<div v-if="next.length" @pointerdown="down" @pointerup="up" @pointerenter="stop" @pointerleave="play" @pointercancel="play">
			<div class="card" style="overflow: hidden; touch-action: pan-y; user-select: none"><Transition name="slide" mode="out-in"><PostRow :key="next[i].id" :post="next[i]" :to="`/results/post?id=${next[i].id}`" :size="66" draggable="false" style="min-height: 86px; box-sizing: border-box; padding: 10px 12px 10px 10px" @click="tap" /></Transition></div>
			<div v-if="next.length > 1" role="group" aria-label="Next posts" class="dots"><button v-for="(p, k) in next" :key="p.id" type="button" :aria-label="p.title" :aria-pressed="k === i" @click="i = k"><span /></button></div>
		</div>
		<div v-else class="card none"><p style="margin: 0 0 14px">Nothing is scheduled yet.</p><a href="/new" class="btn main"><Icon name="plus" />Create a post</a></div>
		<DraftStrip />
		<div class="head"><h2>Last 30 days</h2><a href="/results" class="blue" style="font-size: 15px; padding: 10px 0">Insights</a></div>
		<div class="card" style="padding: 14px 16px 6px"><Measures v-model="m" :list="[0, 5, 2].map((k) => all[k])" look="row" /><Chart :values="line(m)" :name="NAMES[m]" :posts="inWindow" :height="110" small /></div>
		<template v-if="fresh.length"><div class="head"><h2>New comments</h2><a href="/comments" class="blue" style="font-size: 15px; padding: 10px 0">See all</a></div><div class="card" style="padding: 0 14px"><a v-for="(c, k) in fresh.slice(0, 2)" :key="c.id" :href="`/comments/reply?id=${c.id}`" :style="{ display: 'flex', gap: '14px', alignItems: 'center', padding: '12px 0', borderTop: k ? '1px solid #E3E4E9' : 0 }"><CommentPic :c="c" :size="48" /><span class="grow" style="line-height: 1.4"><b style="font-weight: 600">{{ c.who }}</b> <span class="soft" style="font-size: 14px">{{ ago(c.at) }}</span><span style="display: block">{{ c.text }}</span></span></a></div></template>
	</Phone>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { loadOnce } from '../accounts'
import { NAMES, inWindow, line, totals } from '../insights'
import { ago, brandOf, db, fresh, initials, nextUp } from '../store'
import Bell from '../parts/Bell.vue'
import BrandMark from '../parts/BrandMark.vue'
import Chart from '../parts/Chart.vue'
import CommentPic from '../parts/CommentPic.vue'
import DraftStrip from '../parts/DraftStrip.vue'
import Icon from '../parts/Icon.vue'
import Measures from '../parts/Measures.vue'
import Notices from '../parts/Notices.vue'
import Phone from '../parts/Phone.vue'
import PostRow from '../parts/PostRow.vue'

loadOnce()
const brand = computed(() => brandOf())
const m = ref(0)
const all = computed(() => totals())
// The next posts, one at a time: they change on their own, with a swipe, or with the dots.
const next = computed(() => nextUp.value.slice(0, 5))
const i = ref(0)
watch(next, (list) => { if (i.value >= list.length) i.value = 0 })
const move = (n) => { i.value = (i.value + n + next.value.length) % next.value.length }
let timer, x = 0, swiped = false
const stop = () => clearInterval(timer)
const play = () => { stop(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => { if (next.value.length > 1) move(1) }, 4500) }
const down = (e) => { x = e.clientX; swiped = false; stop() }
const up = (e) => { if (Math.abs(e.clientX - x) > 40 && next.value.length > 1) { swiped = true; move(e.clientX < x ? 1 : -1) } play() }
const tap = (e) => { if (swiped) { e.preventDefault(); swiped = false } }
onMounted(play)
onBeforeUnmount(stop)
</script>

<style scoped>
.dots { display: flex; justify-content: center; margin-bottom: -10px; } .dots button { height: 34px; padding: 0 5px; border: 0; background: none; cursor: pointer; display: flex; align-items: center; } .dots span { width: 7px; height: 7px; border-radius: 9px; background: #B9BDC8; transition: width .25s, background-color .25s; } .dots [aria-pressed="true"] span { width: 20px; background: #2152F3; }
.slide-enter-active, .slide-leave-active { transition: opacity .18s, transform .18s; } .slide-enter-from { opacity: 0; transform: translateX(16px); } .slide-leave-to { opacity: 0; transform: translateX(-16px); }
@media (prefers-reduced-motion: reduce) { .slide-enter-active, .slide-leave-active { transition: none; } }
</style>
