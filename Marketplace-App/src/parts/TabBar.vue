<template>
	<nav aria-label="Main">
		<a v-for="tab in TABS" :key="tab.to" :href="tab.to" :aria-current="here(tab) ? 'page' : null" :class="{ make: tab.make, tapped: tap.to === tab.to }" @click="tapped(tab.to)">
			<span v-if="tab.make" class="plus" :key="beat(tab)"><Icon name="plus" :size="26" bold /></span>
			<TabIcon v-else :key="beat(tab)" class="icon" :name="tab.icon" :bold="here(tab)" :play="tap.to === tab.to" />{{ tab.label }}
		</a>
	</nav>
</template>

<script setup>
import { useRoute } from 'vue-router'
import Icon from './Icon.vue'
import TabIcon from './TabIcon.vue'
import { tap, tapped } from '../motion'

const path = useRoute().path
const under = (to) => path === to || path.startsWith(to + '/')
// A tab stays lit on the pages that are opened from it.
const here = (tab) => under(tab.to) || !!tab.holds?.some(under)
// A new key starts the animation again when the same tab is tapped twice.
const beat = (tab) => (tap.to === tab.to ? tap.n : 0)
const TABS = [
	{ to: '/home', icon: 'home', label: 'Home' }, { to: '/calendar', icon: 'calendar', label: 'Calendar' }, { to: '/new', make: true, label: 'Create' },
	{ to: '/results', icon: 'results', label: 'Insights', holds: ['/comments'] }, { to: '/menu', icon: 'profile', label: 'Profile', holds: ['/accounts', '/brands', '/team'] }
]
</script>

<style scoped>
nav { position: relative; z-index: 2; flex: none; display: grid; grid-template-columns: repeat(5, 1fr); border-top: 1px solid #E3E4E9; padding: 6px 8px max(8px, env(safe-area-inset-bottom)); background: #fff; }
a { position: relative; min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-size: 12px; font-weight: 500; color: #5A5E69; }
a[aria-current], .make { color: #2152F3; }
/* A circle that rises out of the bar; the white ring cuts it out of the bar's top line. The label stays level with the others. */
.make { justify-content: flex-end; padding-bottom: 4px; box-sizing: border-box; }
.plus { position: absolute; left: 50%; top: -26px; width: 56px; height: 56px; box-sizing: border-box; margin-left: -28px; border: 4px solid #fff; border-radius: 50%; background: #2152F3; color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 16px -4px rgba(33,82,243,.55); }
/* Tap: each icon has its own movement, in TabIcon; the plus springs, makes a quarter turn and sends out a ring. */
.icon, .plus { transition: transform .12s; }
a:active .icon, a:active .plus { transform: scale(.86); }
.tapped .plus { animation: press .45s cubic-bezier(.3, .7, .3, 1); }
.tapped .plus > * { animation: turn .45s cubic-bezier(.3, .7, .3, 1); }
@keyframes press { 0% { transform: scale(.86); } 50% { transform: scale(1.1); } 100% { transform: none; } }
.tapped .plus::after { content: ''; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid #2152F3; animation: ring .6s ease-out both; }
@keyframes ring { from { opacity: .6; } to { opacity: 0; transform: scale(1.45); } }
@keyframes turn { from { transform: rotate(-90deg); } to { transform: none; } }
@media (prefers-reduced-motion: reduce) { .icon, .plus, .tapped .plus, .tapped .plus > *, .tapped .plus::after { transition: none; animation: none; } .tapped .plus::after { content: none; } }
</style>
