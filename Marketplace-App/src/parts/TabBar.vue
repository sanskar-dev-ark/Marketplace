<template>
	<nav aria-label="Main">
		<span aria-hidden="true" class="mark" :class="{ off: at === 2 || at < 0 }" :style="{ transform: `translateX(${Math.max(0, at) * 100}%)` }"><i /></span>
		<a v-for="tab in TABS" :key="tab.to" :href="tab.to" :aria-current="here(tab) ? 'page' : null" :class="{ make: tab.make, tapped: tap.to === tab.to }" @click="tapped(tab.to)">
			<span v-if="tab.make" class="plus" :key="beat(tab)"><Icon name="plus" :size="26" bold /></span>
			<TabIcon v-else :key="beat(tab)" class="icon" :name="tab.icon" :bold="here(tab)" :play="tap.to === tab.to" />{{ tab.label }}
		</a>
	</nav>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Icon from './Icon.vue'
import TabIcon from './TabIcon.vue'
import { mark, tap, tapped } from '../motion'

const path = useRoute().path
const under = (to) => path === to || path.startsWith(to + '/')
// A tab stays lit on the pages that are opened from it.
const here = (tab) => under(tab.to) || !!tab.holds?.some(under)
// A new key starts the animation again when the same tab is tapped twice.
const beat = (tab) => (tap.to === tab.to ? tap.n : 0)
const TABS = [
	{ to: '/home', icon: 'home', label: 'Home' }, { to: '/calendar', icon: 'calendar', label: 'Calendar', holds: ['/drafts'] }, { to: '/new', make: true, label: 'Create' },
	{ to: '/results', icon: 'results', label: 'Insights', holds: ['/comments'] }, { to: '/menu', icon: 'profile', label: 'Profile', holds: ['/accounts', '/brands', '/team'] }
]
// The marker starts where it was on the page before, and slides to this page's tab.
const now = TABS.findIndex(here)
const at = ref(mark.at < 0 ? now : mark.at)
onMounted(() => { mark.at = now; setTimeout(() => { at.value = now }, 30) })
</script>

<style scoped>
nav { position: absolute; z-index: 3; left: 12px; right: 12px; bottom: max(12px, env(safe-area-inset-bottom)); display: grid; grid-template-columns: repeat(5, 1fr); padding: 6px; border-radius: 28px; background: rgba(255,255,255,.97); box-shadow: 0 0 0 1px rgba(33,82,243,.07), 0 18px 40px -14px rgba(11,31,107,.45); touch-action: none; }
a { position: relative; min-height: 54px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-size: 12px; font-weight: 600; color: #55607E; transition: color .25s; }
a[aria-current], .make { color: #2152F3; }
.mark { position: absolute; left: 6px; top: 6px; bottom: 6px; width: calc((100% - 12px) / 5); transition: transform .45s cubic-bezier(.3, 1.35, .5, 1); } .mark i { position: absolute; inset: 0 2px; border-radius: 22px; background: #E3EBFF; transition: transform .3s, opacity .3s; } .mark.off i { opacity: 0; transform: scale(.5); }
/* A circle that rises out of the bar. The label stays level with the others. */
.make { justify-content: flex-end; padding-bottom: 5px; box-sizing: border-box; }
.plus { position: absolute; left: 50%; top: -28px; width: 60px; height: 60px; box-sizing: border-box; margin-left: -30px; border: 4px solid #fff; border-radius: 22px; background: linear-gradient(160deg, #4B7BFF, #2152F3 55%, #1237C4); color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 12px 22px -8px rgba(33,82,243,.8); }
/* Tap: each icon has its own movement, in TabIcon; the plus springs, makes a quarter turn and sends out a ring. */
.icon, .plus { transition: transform .12s; }
a:active .icon, a:active .plus { transform: scale(.86); }
.tapped .plus { animation: press .45s cubic-bezier(.3, .7, .3, 1); }
.tapped .plus > * { animation: turn .45s cubic-bezier(.3, .7, .3, 1); }
@keyframes press { 0% { transform: scale(.86); } 50% { transform: scale(1.1); } 100% { transform: none; } }
.tapped .plus::after { content: ''; position: absolute; inset: -4px; border-radius: 24px; border: 2px solid #2152F3; animation: ring .6s ease-out both; }
@keyframes ring { from { opacity: .6; } to { opacity: 0; transform: scale(1.45); } }
@keyframes turn { from { transform: rotate(-90deg); } to { transform: none; } }
@media (prefers-reduced-motion: reduce) { .mark, .mark i, .icon, .plus, .tapped .plus, .tapped .plus > *, .tapped .plus::after { transition: none; animation: none; } .tapped .plus::after { content: none; } }
</style>
