<template>
	<Phone title="Calendar"><template #top><button v-if="!here" type="button" class="btn" style="min-height: 44px; padding: 0 16px" @click="turn(0)">Today</button><a href="/new" class="btn main icon" aria-label="New post"><Icon name="plus" :size="22" bold /></a></template>
		<template #hero><div class="title"><button type="button" class="step" aria-label="Previous month" @click="turn(-1)"><Icon name="back" :size="22" bold /></button><div aria-live="polite"><Transition :name="back ? 'down' : 'up'" mode="out-in"><div :key="day.slice(0, 7)"><b>{{ monthOf(day) }}</b><span class="soft">{{ day.slice(0, 4) }}, {{ inMonth || 'no' }} post{{ inMonth === 1 ? '' : 's' }}</span></div></Transition></div><button type="button" class="step" aria-label="Next month" @click="turn(1)"><Icon name="next" :size="22" bold /></button></div></template>
		<div class="card box">
			<div aria-hidden="true" class="seven dow"><span v-for="d in DAYS" :key="d">{{ d.slice(0, 3) }}</span></div>
			<!-- The months on both sides are there already, so they follow the finger in. -->
			<div ref="view" class="view" data-swipe :style="{ height: rows * 66 - 4 + 'px' }"><div class="track" :class="{ slides }" :style="{ transform: `translateX(calc(${-to * 100}% + ${dx}px))` }">
				<div v-for="(first, k) in months" :key="first" class="seven page" :style="{ left: (k - 1) * 100 + '%' }" :inert="k !== 1" :aria-hidden="k !== 1 || null"><template v-for="d in grid(first)" :key="d"><span v-if="d.slice(0, 7) !== first.slice(0, 7)" /><a v-else :href="`/calendar/day?d=${d}`" draggable="false" class="cell" :class="{ now: d === today, has: on(d).length, past: d < today }" :aria-label="`${longDay(d)}, ${on(d).length || 'no'} post${on(d).length === 1 ? '' : 's'}`"><b>{{ +d.slice(8) }}</b><span v-if="on(d).length" class="pic"><Design :d="on(d)[0].design" square /><small v-if="on(d).length > 1">{{ on(d).length }}</small></span></a></template></div>
			</div></div>
		</div>
		<a href="/drafts" class="card drafts"><span class="ic"><Icon name="pen" :size="21" /></span><span class="grow">Drafts</span><span class="soft">{{ drafts.length || 'None' }}</span><Icon name="next" class="soft" /></a>
		<div class="head"><h2>Next up</h2></div>
		<PostRow v-for="p in nextUp.slice(0, 3)" :key="p.id" :post="p" :to="`/results/post?id=${p.id}&day=${p.day}`" :size="62" class="card" style="padding: 11px 16px 11px 11px; margin-bottom: 12px" />
		<div v-if="!nextUp.length" class="card none">Nothing is scheduled yet.</div>
	</Phone>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { grid, page, stepMonth, thisMonth } from '../calendar'
import { drafts } from '../drafts'
import { buzz, calm, follow } from '../gesture'
import { DAYS, addDays, longDay, monthOf, nextUp, posts, today } from '../store'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import PostRow from '../parts/PostRow.vue'
const day = computed(() => thisMonth())
const here = computed(() => day.value.slice(0, 7) === today.value.slice(0, 7))
const byDay = computed(() => Map.groupBy ? Map.groupBy(posts.value, (p) => p.day) : posts.value.reduce((all, p) => all.set(p.day, [...(all.get(p.day) ?? []), p]), new Map()))
const on = (d) => byDay.value.get(d) ?? []
const inMonth = computed(() => posts.value.filter((p) => p.day.slice(0, 7) === day.value.slice(0, 7)).length)
const months = computed(() => { const first = day.value.slice(0, 8) + '01'; return [addDays(first, -1).slice(0, 8) + '01', first, addDays(first, 32).slice(0, 8) + '01'] })
const rows = computed(() => grid(months.value[1 + to.value]).length / 7)
const view = ref(), back = ref(false), dx = ref(0), slides = ref(false), to = ref(0)
let timer, stop
// Slides to the month next door, then makes it the middle one. "Today" may be far away, so it is shown at once.
function turn(n) {
	if (to.value) return
	back.value = n < 0 || (!n && today.value < day.value)
	const settle = () => { slides.value = false; to.value = 0; if (n) stepMonth(n); else page.day = today.value }
	dx.value = 0
	if (!n || calm()) return settle()
	slides.value = true
	to.value = n
	timer = setTimeout(settle, 330)
}
onMounted(() => {
	stop = follow(view.value, {
		may: () => !to.value,
		start: () => { slides.value = false },
		move: (d) => { dx.value = d },
		end: (d, speed) => { if (Math.abs(d) > 80 || (Math.abs(d) > 24 && Math.abs(speed) > .4)) { buzz(); turn(d < 0 ? 1 : -1) } else { slides.value = !calm(); dx.value = 0 } }
	})
})
onBeforeUnmount(() => { stop?.(); if (to.value) stepMonth(to.value); clearTimeout(timer) })
</script>

<style scoped>
.title { display: flex; align-items: center; justify-content: space-between; text-align: center; min-height: 74px; } .title b { display: block; font: 700 32px/1.1 var(--display); letter-spacing: -.035em; } .title .soft { font-size: 15px; } .step { flex: none; width: 46px; height: 46px; padding: 0; border: 0; border-radius: 16px; background: rgba(255,255,255,.16); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform .22s cubic-bezier(.3, 1.8, .5, 1); } .step:active { transform: scale(.88); }
.up-enter-active, .up-leave-active, .down-enter-active, .down-leave-active { transition: opacity .13s, transform .13s; } .up-enter-from, .down-leave-to { opacity: 0; transform: translateX(18px); } .up-leave-to, .down-enter-from { opacity: 0; transform: translateX(-18px); }
.box { padding: 16px 12px 12px; margin-top: -4px; } .seven { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; } .dow { margin-bottom: 8px; font-size: 12px; font-weight: 600; color: #55607E; text-align: center; }
.view { position: relative; overflow: hidden; margin: 0 -12px; touch-action: pan-y; transition: height .3s cubic-bezier(.2, .9, .3, 1); } .track { position: absolute; inset: 0; } .track.slides { transition: transform .33s cubic-bezier(.2, .9, .25, 1); } .page { position: absolute; top: 0; width: 100%; box-sizing: border-box; padding: 0 12px; user-select: none; -webkit-user-select: none; }
.cell { min-width: 0; height: 62px; box-sizing: border-box; padding-top: 2px; display: flex; flex-direction: column; align-items: center; gap: 1px; border-radius: 14px; font-size: 14px; } .cell:active { background: #E3EBFF; } .cell b { min-width: 24px; line-height: 24px; border-radius: 99px; text-align: center; font-weight: 600; } .past b { color: #55607E; font-weight: 500; } .now b { background: #2152F3; color: #fff; font-weight: 700; }
.pic { position: relative; width: 33px; } .pic :deep(svg) { width: 100%; border-radius: 10px; box-shadow: 0 5px 10px -5px rgba(11,31,107,.6); } .past .pic :deep(svg) { opacity: .62; } small { position: absolute; right: -6px; bottom: -4px; min-width: 18px; box-sizing: border-box; padding: 0 4px; border: 2px solid #fff; border-radius: 99px; background: #0B1F6B; color: #fff; font-size: 11px; line-height: 14px; font-weight: 700; text-align: center; }
.drafts { display: flex; align-items: center; gap: 13px; min-height: 66px; padding: 0 16px 0 12px; margin-top: 16px; font-weight: 600; } .drafts .soft { font-weight: 400; } .ic { width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 15px; background: #FFE99A; color: #5C4300; }
@media (prefers-reduced-motion: reduce) { .up-enter-active, .up-leave-active, .down-enter-active, .down-leave-active, .view, .track.slides, .step { transition: none; } }
</style>
