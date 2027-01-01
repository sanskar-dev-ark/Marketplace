<template>
	<Phone>
		<template #head><a href="/brands" aria-label="Switch brand" class="brand"><BrandMark :brand="brand" :size="40" /><h1>{{ brand.name || 'New brand' }}</h1><Icon name="updown" :size="18" /></a><Bell phone /><a href="/menu" aria-label="Your account" class="me">{{ initials(self.name) }}</a></template>
		<template #hero>
			<p class="hello">{{ hello }}, {{ self.name.split(/[ @]/)[0] }}</p>
			<p class="big">{{ next.length ? `${nextUp.length} post${nextUp.length === 1 ? ' is' : 's are'} ready to go` : can('create') ? 'What will you share next?' : 'Nothing is scheduled yet' }}</p>
			<Deck v-if="next.length" :posts="next" />
			<a v-else href="/new" class="btn first"><Icon name="plus" :size="20" bold />Create a post</a>
		</template>
		<div class="notes"><Notices /></div>
		<nav aria-label="Shortcuts" class="quick"><a v-for="(x, k) in QUICK" :key="x.to" :href="x.to" class="pop" :style="{ '--k': k }"><span :class="x.tone"><Icon :name="x.icon" :size="25" /><b v-if="x.n?.()">{{ x.n() }}</b></span>{{ x.label }}</a></nav>
		<Suggest phone />
		<section aria-label="Insights"><div class="head"><h2>Insights<span class="soft days">last 30 days</span></h2><a href="/results" class="blue more">See all</a></div>
			<div class="card" style="padding: 18px 16px 6px"><Measures v-model="m" :list="[5, 0, 1].map((k) => all[k])" look="row" /><Chart :values="line(m)" :name="NAMES[m]" :posts="inWindow" :height="116" small /></div></section>
		<section v-if="best.length" aria-label="Best posts"><div class="head"><h2>Best posts</h2><a href="/results" class="blue more">See all</a></div>
			<div class="tops"><a v-for="(p, k) in best.slice(0, 5)" :key="p.id" :href="`/results/post?id=${p.id}`" class="card"><span class="pic"><Design :data-art="p.id" :d="p.design" square /><i aria-hidden="true">{{ k + 1 }}</i></span><span class="grow"><span class="name">{{ p.title }}</span><b><Num :v="num(stat(p, 5))" /></b><span class="soft">interactions</span><span class="track"><i v-fill="'width'" :style="{ width: (stat(p, 5) / stat(best[0], 5)) * 100 + '%' }" /></span></span></a></div></section>
		<section aria-label="This week"><div class="head"><h2>This week</h2><a href="/calendar" class="blue more">Calendar</a></div>
			<div class="week"><a v-for="(d, k) in week" :key="d.day" :href="`/calendar/day?d=${d.day}`" class="pop" :class="{ now: d.day === today, has: d.post, past: d.day < today }" :style="{ '--k': k }" :aria-label="`${longDay(d.day)}, ${d.n || 'no'} post${d.n === 1 ? '' : 's'}`"><span class="face"><Design v-if="d.post" :d="d.post.design" square /><Icon v-else-if="d.day >= today" name="plus" :size="16" bold /></span>{{ DAYS[k].slice(0, 3) }}</a></div></section>
		<DraftStrip />
	</Phone>
</template>

<script setup>
import { computed, ref } from 'vue'
import { loadOnce } from '../accounts'
import { monday } from '../calendar'
import { drafts } from '../drafts'
import { NAMES, best, inWindow, line, num, stat, totals } from '../insights'
import { DAYS, addDays, brandOf, can, clock, initials, longDay, nextUp, posts, self, today } from '../store'
import Bell from '../parts/Bell.vue'
import BrandMark from '../parts/BrandMark.vue'
import Chart from '../parts/Chart.vue'
import Deck from '../parts/Deck.vue'
import Design from '../parts/Design.vue'
import DraftStrip from '../parts/DraftStrip.vue'
import Icon from '../parts/Icon.vue'
import Measures from '../parts/Measures.vue'
import Notices from '../parts/Notices.vue'
import Num from '../parts/Num.vue'
import Phone from '../parts/Phone.vue'
import Suggest from '../parts/Suggest.vue'

loadOnce()
const brand = computed(() => brandOf())
const m = ref(5)
const all = computed(() => totals())
const next = computed(() => nextUp.value.slice(0, 5))
const hello = computed(() => { const h = clock.now.getHours(); return h < 5 ? 'Hello' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' })
const week = computed(() => Array.from({ length: 7 }, (_, i) => { const day = addDays(monday(today.value), i), on = posts.value.filter((p) => p.day === day); return { day, post: on[0], n: on.length } }))
const QUICK = [can('create') && { to: '/new', icon: 'wand', label: 'Create', tone: 'a' }, can('create') && { to: '/drafts', icon: 'pen', label: 'Drafts', tone: 'b', n: () => drafts.value.length }, { to: '/results', icon: 'results', label: 'Insights', tone: 'c' }, can('accounts') ? { to: '/accounts', icon: 'accounts', label: 'Accounts', tone: 'd' } : { to: '/comments', icon: 'comments', label: 'Comments', tone: 'd' }, !can('create') && { to: '/calendar', icon: 'calendar', label: 'Calendar', tone: 'a' }].filter(Boolean)
</script>

<style scoped>
.brand { flex: 1; min-width: 0; min-height: 44px; display: flex; align-items: center; gap: 10px; } .brand h1 { flex: 0 1 auto; } .brand svg:first-child { box-shadow: 0 0 0 2px rgba(255,255,255,.75); }
.me { width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 99px; background: #fff; color: #1237C4; font-size: 15px; font-weight: 700; }
.hello { margin: 4px 0 0; font-size: 16px; color: #DCE6FF; } .big { margin: 0 0 16px; font: 700 28px/1.15 var(--display); letter-spacing: -.03em; }
.first { background: #fff; color: #2152F3 !important; border: 0; margin: 4px 0 14px; }
.notes:empty, .notes:not(:has(*)) { display: none; } .notes { display: grid; gap: 10px; margin-bottom: 18px; }
.quick { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; } .quick a { display: flex; flex-direction: column; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; } .quick span { position: relative; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; border-radius: 22px; transition: transform .3s cubic-bezier(.3, 1.8, .5, 1); } .quick a:active span { transform: scale(.88) rotate(-4deg); }
.a { background: #2152F3; color: #fff; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; } .quick b { position: absolute; right: -5px; top: -5px; min-width: 22px; height: 22px; box-sizing: border-box; padding: 0 5px; border: 2px solid #F1F5FF; border-radius: 99px; background: #0B1F6B; color: #fff; font-size: 12px; line-height: 18px; text-align: center; }
.more { font-size: 15px; padding: 10px 0; }
/* A ring like a story's: blue where something is still to go out, grey where it is done, dashed where the day is free. */
.week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px; } .week a { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; color: #55607E; } .face { width: 100%; max-width: 44px; aspect-ratio: 1; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1.5px dashed #9DB0E6; color: #2152F3; } .face :deep(svg[role]) { width: 100%; border-radius: 50%; }
.has .face { padding: 3px; border: 2.5px solid #2152F3; } .past .face { border-color: #C5CFEA; } .past:not(.has) .face { border-style: solid; border-width: 1.5px; background: #E7EDFC; } .now { color: #1237C4 !important; font-weight: 700 !important; } .now .face { box-shadow: 0 0 0 4px #D3DFFF; }
.days { margin-left: 8px; font: 400 14px 'Geist', sans-serif; letter-spacing: 0; }
.tops { display: flex; gap: 12px; margin: 0 -20px; padding: 4px 20px 16px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 20px; scrollbar-width: none; } .tops a { flex: 0 0 264px; box-sizing: border-box; scroll-snap-align: start; display: flex; gap: 14px; padding: 12px; } .pic { position: relative; flex: none; width: 96px; } .pic svg { width: 100%; border-radius: 16px; } .pic i { position: absolute; left: -5px; top: -5px; width: 28px; height: 28px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: 2.5px solid #fff; border-radius: 99px; background: #2152F3; color: #fff; font: 700 14px var(--display); } .tops a:first-child .pic i { background: #FFD23F; color: #4A3500; }
.tops .grow { display: flex; flex-direction: column; min-width: 0; line-height: 1.3; } .name { font-weight: 600; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .tops b { margin-top: 4px; font: 700 26px/1.15 var(--display); letter-spacing: -.03em; } .tops .soft { font-size: 14px; } .track { display: block; height: 6px; margin-top: auto; border-radius: 9px; background: #E3EBFF; } .track i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, #7FA6FF, #2152F3); }
</style>
