<template>
	<Phone :title="longDay(day)" back="/calendar"><template #top><button v-if="day >= today" data-create type="button" class="btn main icon" aria-label="Add a post" @click="addTo(day)"><Icon name="plus" :size="22" bold /></button></template>
		<template #hero><div ref="strip" role="group" aria-label="Day" class="strip" data-swipe><button v-for="(d, i) in week" :key="i" type="button" :aria-label="longDay(d)" :aria-pressed="d === day" @click="open(d)">{{ DAYS[i].slice(0, 3) }}<b>{{ +d.slice(8) }}</b><i v-if="on(d).length" /></button></div></template>
		<div ref="list" class="list" data-swipe><Transition :name="back ? 'before' : 'after'" mode="out-in"><div :key="day">
			<a v-for="p in rows" :key="p.id" :href="`/results/post?id=${p.id}&day=${day}`" class="line"><span class="time">{{ p.time ? clockTime(p.time).replace(/ (am|pm)/, '') : '' }}<small>{{ p.time ? clockTime(p.time).slice(-2) : 'No time' }}</small></span><span class="card post"><Design :data-art="p.id" :d="p.design" square style="width: 96px; flex: none; border-radius: 16px" /><span class="grow text"><b>{{ p.title }}</b><span v-if="p.stats" class="soft">{{ num(stat(p, 0)) }} views, {{ num(stat(p, 5)) }} interactions</span><span class="last"><Status :post="p" /><span class="nets"><Net v-for="n in p.nets" :key="n" :n="n" /></span></span></span></span></a>
			<div v-if="!rows.length" class="free"><svg aria-hidden="true" width="120" height="96" viewBox="0 0 120 96" fill="none"><rect x="26" y="20" width="68" height="62" rx="18" fill="#fff" /><path d="M26 42h68M44 12v16M76 12v16" stroke="#2152F3" stroke-width="5" stroke-linecap="round" /><path class="spark" d="M60 52v18M51 61h18" stroke="#2152F3" stroke-width="5" stroke-linecap="round" /><circle cx="105" cy="22" r="6" fill="#FFD23F" /><circle cx="13" cy="66" r="4" fill="#8FB0FF" /></svg><p>No posts on this day</p><button v-if="day >= today" data-create type="button" class="btn main" @click="addTo(day)"><Icon name="plus" bold />Add a post</button></div>
		</div></Transition></div>
	</Phone>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { monday, page } from '../calendar'
import { addTo } from '../drafts'
import { buzz, follow } from '../gesture'
import { num, stat } from '../insights'
import { router } from '../router'
import { DAYS, addDays, clockTime, longDay, posts, today } from '../store'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import Status from '../parts/Status.vue'
const route = useRoute()
const day = computed(() => (/^\d{4}-\d\d-\d\d$/.test(route.query.d ?? '') ? route.query.d : today.value))
const week = computed(() => Array.from({ length: 7 }, (_, i) => addDays(monday(day.value), i)))
const on = (d) => posts.value.filter((p) => p.day === d)
const rows = computed(() => on(day.value))
const back = ref(false), strip = ref(), list = ref()
const open = (d) => { if (d === day.value) return; back.value = d < day.value; page.day = d; router.replace(`/calendar/day?d=${d}`) }
// The week moves by a week, the posts under it by a day.
const stops = []
onMounted(() => {
	for (const [el, n] of [[strip.value, 7], [list.value, 1]]) stops.push(follow(el, {
		may: (e) => e.clientX >= 32, // from the edge, a swipe goes back
		start: () => { el.style.transition = 'none' },
		move: (d) => { el.style.transform = `translateX(${d * .4}px)` },
		end: (d, speed) => { el.style.transition = 'transform .3s cubic-bezier(.2, 1.2, .35, 1)'; el.style.transform = ''; if (Math.abs(d) > 50 || Math.abs(speed) > .5) { buzz(); open(addDays(day.value, d < 0 ? n : -n)) } }
	}))
})
onBeforeUnmount(() => stops.forEach((stop) => stop()))
</script>

<style scoped>
.strip { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; touch-action: pan-y; } .strip button { position: relative; min-width: 0; height: 72px; padding: 9px 0 0; border: 0; border-radius: 18px; background: rgba(255,255,255,.13); color: #DCE6FF; font-size: 12px; font-weight: 600; line-height: 1.35; cursor: pointer; transition: background-color .25s, color .25s, transform .3s cubic-bezier(.3, 1.6, .5, 1); } .strip b { display: block; font: 700 20px/1.25 var(--display); color: #fff; } .strip i { position: absolute; left: 50%; bottom: 7px; width: 6px; height: 6px; margin-left: -3px; border-radius: 9px; background: #FFD23F; }
.strip [aria-pressed="true"] { background: #fff; color: #2152F3; transform: translateY(-3px); } .strip [aria-pressed="true"] b { color: #1237C4; } .strip [aria-pressed="true"] i { background: #2152F3; }
.list { min-height: 46dvh; touch-action: pan-y; user-select: none; -webkit-user-select: none; } .line { display: flex; gap: 12px; } .time { position: relative; flex: none; width: 46px; padding-top: 10px; font: 700 17px/1.2 var(--display); } .time small { display: block; font: 500 13px 'Geist', sans-serif; color: #55607E; } .line:not(:last-of-type) .time::after { content: ''; position: absolute; left: 4px; top: 58px; bottom: -4px; width: 2px; border-radius: 2px; background: #C9D6FB; }
.post { flex: 1; display: flex; gap: 14px; padding: 10px; margin-bottom: 14px; } .text { min-height: 96px; display: flex; flex-direction: column; line-height: 1.35; } .text b { font-weight: 700; } .text .soft { font-size: 14px; } .last { margin-top: auto; padding-top: 8px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
.free { padding-top: 34px; text-align: center; } .free p { margin: 12px 0 18px; font: 700 20px var(--display); letter-spacing: -.02em; }
.after-enter-active, .after-leave-active, .before-enter-active, .before-leave-active { transition: opacity .16s, transform .2s cubic-bezier(.2, .9, .3, 1); } .after-enter-from, .before-leave-to { opacity: 0; transform: translateX(46px); } .after-leave-to, .before-enter-from { opacity: 0; transform: translateX(-46px); }
@media (prefers-reduced-motion: no-preference) { .spark { transform-origin: 60px 61px; animation: beat 2.4s ease-in-out infinite; } @keyframes beat { 50% { transform: scale(1.25) rotate(90deg); } } } @media (prefers-reduced-motion: reduce) { .strip button, .after-enter-active, .after-leave-active, .before-enter-active, .before-leave-active { transition: none; } }
</style>
