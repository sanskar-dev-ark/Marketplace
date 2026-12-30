<template>
	<Phone>
		<template #head><span class="mark"><BrandMark :brand="{ name: adm.company.name, logo: adm.company.logo, c: ['#FFFFFF'], f: 'modern' }" :size="40" /></span><h1>{{ adm.company.name }}<small>Admin</small></h1><a href="/admin/more" aria-label="More" class="me">{{ initials(adm.me.name) }}</a></template>
		<template #hero>
			<div class="first"><div class="grow"><p class="hello">{{ hello }}, {{ adm.me.name.split(' ')[0] }}</p><p class="big">{{ !lib.ready ? 'Opening the library' : live.length ? `${live.length} template${live.length === 1 ? '' : 's'} live for users` : 'Nothing is live yet' }}</p></div><Fan v-if="fresh.length" :of="fresh" /></div>
			<div class="sums"><a v-for="x in sums" :key="x.label" :href="x.to"><b><Num :v="x.n" /></b>{{ x.label }}</a></div>
		</template>
		<nav aria-label="Shortcuts" class="quick"><a v-for="(x, k) in QUICK" :key="x.to" :href="x.to" class="pop" :style="{ '--k': k }"><span :class="x.tone"><Icon :name="x.icon" :size="25" /></span>{{ x.label }}</a></nav>
		<LibState>
			<section v-if="waiting.length" aria-label="Drafts"><div class="head"><h2>Drafts to finish</h2><a href="/admin/templates?show=draft" class="blue more">See all</a></div><TransitionGroup tag="div" name="go" class="rows"><DraftRow v-for="(t, i) in waiting.slice(0, 3)" :key="t.id" :t="t" phone :hint="!i" /></TransitionGroup></section>
			<section aria-label="To do"><div class="head"><h2>Worth doing next</h2></div><Advice /></section>
			<section v-if="fresh.length" aria-label="What users see"><div class="head"><h2>What users see</h2><a href="/admin/templates?show=live" class="blue more">See all</a></div><div class="strip"><a v-for="t in fresh.slice(0, 8)" :key="t.id" :href="`/admin/template?id=${t.id}`"><Design :data-art="'t' + t.id" :d="showKit(t.kit)" :brand="look" :label="t.name" square /><b>{{ t.name }}</b></a></div></section>
			<section aria-label="Templates by audience"><div class="head"><h2>Templates by audience</h2></div><Spread /></section>
		</LibState>
	</Phone>
</template>

<script setup>
import { adm } from '../admin'
import { showKit } from '../design'
import { lib, live, loadLibrary, look } from '../library'
import { fresh, hello, sums, waiting } from '../overview'
import { initials } from '../store'
import Advice from '../parts/Advice.vue'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import DraftRow from '../parts/DraftRow.vue'
import Fan from '../parts/Fan.vue'
import Icon from '../parts/Icon.vue'
import LibState from '../parts/LibState.vue'
import Num from '../parts/Num.vue'
import Phone from '../parts/Phone.vue'
import Spread from '../parts/Spread.vue'
loadLibrary()
const QUICK = [{ to: '/admin/new', icon: 'wand', label: 'Design', tone: 'a' }, { to: '/admin/audiences?new=1', icon: 'team', label: 'Audience', tone: 'c' }, { to: '/admin/users', icon: 'profile', label: 'Users', tone: 'd' }, { to: '/admin/plans', icon: 'star', label: 'Plans', tone: 'b' }]
</script>

<style scoped>
.mark { display: flex; border-radius: 10px; box-shadow: 0 0 0 2px rgba(255,255,255,.75); } h1 { line-height: 1.15; } small { display: block; font: 500 13px 'Geist', sans-serif; letter-spacing: 0; color: #DCE6FF; } .me { width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 99px; background: #fff; color: #1237C4; font-size: 15px; font-weight: 700; }
.first { display: flex; align-items: center; gap: 4px; } .first .grow { min-width: 0; } .fan { margin-right: -14px; } .hello { margin: 0; font-size: 16px; color: #DCE6FF; } .big { margin: 2px 0 0; font: 700 27px/1.13 var(--display); letter-spacing: -.03em; }
.sums { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 16px; padding: 12px 0; border-radius: 22px; background: rgba(9,30,120,.34); text-align: center; } .sums a { font-size: 14px; color: #DCE6FF; } .sums a + a { border-left: 1px solid rgba(255,255,255,.18); } .sums b { display: block; font: 700 25px/1.2 var(--display); color: #fff; }
.quick { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 4px; } .quick a { display: flex; flex-direction: column; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; } .quick span { width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; border-radius: 22px; transition: transform .3s cubic-bezier(.3, 1.8, .5, 1); } .quick a:active span { transform: scale(.88) rotate(-4deg); } .a { background: #2152F3; color: #fff; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; }
.more { font-size: 15px; padding: 10px 0; } .rows { display: grid; gap: 12px; } .strip { display: flex; gap: 12px; margin: 0 -20px; padding: 4px 20px 10px; overflow-x: auto; scroll-snap-type: x proximity; scroll-padding: 20px; scrollbar-width: none; } .strip a { flex: 0 0 136px; scroll-snap-align: start; transition: transform .25s cubic-bezier(.3, 1.45, .5, 1); } .strip a:active { transform: scale(.96); } .strip svg { width: 100%; border-radius: 20px; box-shadow: var(--lift); } .strip b { display: block; margin: 8px 4px 0; font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.go-leave-active { transition: opacity .2s, transform .2s; } .go-leave-to { opacity: 0; transform: scale(.96); } .go-move { transition: transform .3s; } @media (prefers-reduced-motion: reduce) { .go-leave-active, .go-move { transition: none; } } @media (max-width: 350px) { .fan { display: none; } }
</style>
