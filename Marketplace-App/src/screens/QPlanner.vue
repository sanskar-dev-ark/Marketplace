<template>
	<Phone title="Calendar"><template #top><a href="/new" class="btn main icon" aria-label="New post"><Icon name="plus" :size="22" /></a></template>
		<div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px"><h2 aria-live="polite" style="flex: 1; font-size: 19px; letter-spacing: -.02em">{{ monthOf(day) }} {{ day.slice(0, 4) }}</h2><button v-if="!here" type="button" class="btn" style="min-height: 44px; padding: 0 14px" @click="turn(0)">Today</button><button type="button" class="btn icon" aria-label="Previous month" @click="turn(-1)"><Icon name="back" :size="20" /></button><button type="button" class="btn icon" aria-label="Next month" @click="turn(1)"><Icon name="next" :size="20" /></button></div>
		<div aria-hidden="true" class="seven dow"><span v-for="d in DAYS" :key="d">{{ d.slice(0, 3) }}</span></div>
		<div style="overflow: hidden; margin: 0 -4px; padding: 0 4px" @pointerdown="x = $event.clientX" @pointerup="swipe"><Transition :name="back ? 'pageback' : 'page'" mode="out-in"><div :key="day.slice(0, 7)" class="seven" style="touch-action: pan-y; user-select: none"><a v-for="d in grid(day)" :key="d" :href="`/calendar/day?d=${d}`" draggable="false" class="cell" :class="{ now: d === today }" :style="{ visibility: d.slice(0, 7) === day.slice(0, 7) ? 'visible' : 'hidden' }" :aria-label="`${longDay(d)}, ${on(d).length || 'no'} post${on(d).length === 1 ? '' : 's'}`" @click="swiped && $event.preventDefault()"><b>{{ +d.slice(8) }}</b><span class="dots"><i v-for="n in netsOn(d)" :key="n" :style="{ background: DOT[n] }" /></span></a></div></Transition></div>
		<div class="soft legend"><span v-for="(name, n) in NETWORK" :key="n"><i :style="{ background: DOT[n] }" />{{ name }}</span></div>
		<a href="/drafts" class="card" style="display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 0 16px; margin-top: 18px"><Icon name="pen" /><span class="grow" style="font-weight: 500">Drafts</span><span class="soft">{{ drafts.length || 'None' }}</span><Icon name="next" class="soft" /></a>
		<div class="head"><h2>Next up</h2></div>
		<PostRow v-for="p in nextUp.slice(0, 3)" :key="p.id" :post="p" :to="`/results/post?id=${p.id}&day=${p.day}`" class="card" style="padding: 10px; margin-bottom: 12px" />
		<div v-if="!nextUp.length" class="card none">Nothing is scheduled yet.</div>
	</Phone>
</template>

<script setup>
import { computed, ref } from 'vue'
import { DOT, grid, page, stepMonth, thisMonth } from '../calendar'
import { drafts } from '../drafts'
import { DAYS, NETS, NETWORK, longDay, monthOf, nextUp, posts, today } from '../store'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import PostRow from '../parts/PostRow.vue'
const day = computed(() => thisMonth())
const here = computed(() => day.value.slice(0, 7) === today.value.slice(0, 7))
const on = (d) => posts.value.filter((p) => p.day === d)
const netsOn = (d) => NETS.filter((n) => on(d).some((p) => p.nets.includes(n)))
const back = ref(false)
function turn(n) { back.value = n < 0 || (!n && today.value < day.value); if (n) stepMonth(n); else page.day = today.value }
const x = ref(0)
const swiped = ref(false)
const swipe = (e) => { swiped.value = Math.abs(e.clientX - x.value) > 50; if (swiped.value) { turn(e.clientX < x.value ? 1 : -1); setTimeout(() => { swiped.value = false }, 60) } }
</script>

<style scoped>
.seven { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; } .dow { margin-bottom: 6px; font-size: 13px; font-weight: 500; color: #5A5E69; text-align: center; }
.cell { min-width: 0; height: 58px; box-sizing: border-box; padding: 5px 0 0; border: 1px solid #E3E4E9; border-radius: 12px; background: #fff; text-align: center; font-size: 15px; } .cell b { display: block; width: 28px; line-height: 28px; margin: 0 auto 5px; border-radius: 99px; font-weight: 500; } .now b { background: #2152F3; color: #fff; font-weight: 600; } .dots { display: flex; justify-content: center; gap: 3px; } i { width: 7px; height: 7px; border-radius: 9px; }
.legend { display: flex; justify-content: space-between; margin-top: 14px; font-size: 13px; } .legend span { display: inline-flex; align-items: center; gap: 6px; } .legend i { width: 9px; height: 9px; }
.page-enter-active, .page-leave-active, .pageback-enter-active, .pageback-leave-active { transition: opacity .14s, transform .14s; } .page-enter-from, .pageback-leave-to { opacity: 0; transform: translateX(24px); } .page-leave-to, .pageback-enter-from { opacity: 0; transform: translateX(-24px); }
@media (prefers-reduced-motion: reduce) { .page-enter-active, .page-leave-active, .pageback-enter-active, .pageback-leave-active { transition: none; } }
</style>
