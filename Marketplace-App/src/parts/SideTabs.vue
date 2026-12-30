<template>
	<nav ref="nav" aria-label="Main">
		<span v-show="y >= 0" aria-hidden="true" class="mark" :class="{ still }" :style="{ transform: `translateY(${y}px)`, height: h + 'px', left: x + 'px' }" />
		<template v-for="tab in TABS" :key="tab.to">
			<a v-if="tab.make" :href="tab.to" class="make" :class="{ tapped: tap.to === tab.to }" @click="tapped(tab.to)"><span class="plus" :key="beat(tab)"><Icon name="plus" :size="22" bold /></span>{{ tab.label }}</a>
			<component :is="tab.to === '/menu' ? 'button' : 'a'" v-else :type="tab.to === '/menu' ? 'button' : null" :href="tab.to === '/menu' ? null : tab.to" :aria-expanded="tab.to === '/menu' ? open : null" class="tab" :class="{ lit: lit(tab) }" :aria-current="lies(tab) ? 'page' : null" :data-on="lies(tab) || (tab.to === '/menu' && !open && lit(tab)) || null" @click="pressed(tab)">
				<TabIcon :key="beat(tab)" class="icon" :name="tab.icon" :bold="lit(tab)" :play="tap.to === tab.to" />
				<span class="grow">{{ tab.label }}<small v-if="tab.to === '/menu'">{{ self.name }}</small></span>
				<template v-if="tab.to === '/menu'"><span v-if="!open && needSignIn" class="count bad" :aria-label="`${needSignIn} to sign in again`">{{ needSignIn }}</span><Icon name="next" :size="16" class="turn" :class="{ open }" bold /></template>
			</component>
			<div v-if="tab.to === '/menu' ? open : more[tab.to]?.length" class="more">
				<a v-for="x in more[tab.to]" :key="x.to" :href="x.to" :aria-current="under(x.to) ? 'page' : null" :data-on="under(x.to) || null"><Icon :name="x.icon" :size="17" :bold="under(x.to)" /><span class="grow">{{ x.label }}</span><span v-if="x.count" class="count" :class="{ bad: x.bad }">{{ x.count }}</span></a>
				<a v-if="tab.to === '/menu'" href="/login" @click.prevent="logOut"><Icon name="out" :size="17" /><span class="grow">Log out</span></a>
			</div>
		</template>
	</nav>
</template>

<script>
import { ref as keep } from 'vue'
// Each page draws its own sidebar, so what must carry on to the next page is kept here.
const was = { x: 10, y: -1, h: 0 }, opened = keep(false)
</script>

<script setup>
// The phone's bottom bar, standing up: the same places from the same list, with the same icons, colours and movement.
// There is more room here, so the pages that the phone keeps inside a place are listed below it.
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Icon from './Icon.vue'
import TabIcon from './TabIcon.vue'
import { needSignIn } from '../accounts'
import { logOut } from '../actions'
import { drafts } from '../drafts'
import { tap, tapped } from '../motion'
import { can, fresh, self } from '../store'
import { barOf } from '../travel'

const path = useRoute().path
const under = (to) => path === to || path.startsWith(to + '/')
// Create comes first here; on the phone it is in the middle, under the thumb.
const TABS = barOf(path).sort((a, b) => !!b.make - !!a.make)
// "Profile" is a page on the phone only. Here its address shows the home page.
const lies = (tab) => (tab.to === '/menu' ? false : under(tab.to) || (tab.to === '/home' && path === '/menu'))
const lit = (tab) => lies(tab) || !!tab.holds?.some(under)
const beat = (tab) => (tap.to === tab.to ? tap.n : 0)
const more = computed(() => ({
	'/calendar': [can('create') && { to: '/drafts', icon: 'pen', label: 'Drafts', count: drafts.value.length }].filter(Boolean),
	'/results': [{ to: '/comments', icon: 'comments', label: 'Comments', count: fresh.value.length }],
	'/menu': [can('accounts') && { to: '/accounts', icon: 'accounts', label: 'Accounts', count: needSignIn.value, bad: true }, can('brands') && { to: '/brands', icon: 'brands', label: 'Brands' }, can('team') && { to: '/team', icon: 'team', label: 'Team' }, can('plan') && { to: '/plan', icon: 'star', label: 'Plan' }].filter(Boolean)
}))
const open = opened
if (TABS.some((tab) => tab.to === '/menu' && lit(tab))) open.value = true
function pressed(tab) {
	tapped(tab.to)
	if (tab.to === '/menu') { open.value = !open.value; nextTick(place) }
}

// The marker starts where it was on the page before, and slides to this page's place.
const nav = ref(null), x = ref(was.x), y = ref(was.y), h = ref(was.h), still = ref(was.y < 0)
function place() {
	const on = nav.value?.querySelector('[data-on]')
	const box = nav.value?.getBoundingClientRect(), at = on?.getBoundingClientRect()
	x.value = was.x = on ? at.left - box.left : 10
	y.value = was.y = on ? at.top - box.top + nav.value.scrollTop : -1
	h.value = was.h = on ? on.offsetHeight : 0
	const el = nav.value // on a low screen the list scrolls: bring this page's place into sight
	if (on && el.scrollHeight > el.clientHeight) el.scrollTop = Math.max(0, y.value - el.clientHeight / 2)
}
onMounted(() => { if (still.value) { place(); setTimeout(() => { still.value = false }, 60) } else setTimeout(place, 30) })
</script>

<style scoped>
nav { position: relative; flex: 0 1 auto; min-height: 0; margin: 0 -10px; padding: 2px 10px; overflow: hidden auto; scrollbar-width: none; display: flex; flex-direction: column; gap: 3px; }
.tab { position: relative; flex: none; width: 100%; min-height: 48px; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 0 12px; border: 0; border-radius: 18px; background: none; color: #55607E; font: inherit; font-size: 15px; font-weight: 600; text-align: left; cursor: pointer; transition: color .25s, background .2s; }
.lit { color: #2152F3; } .grow { flex: 1; min-width: 0; } small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; font-weight: 400; line-height: 1.3; color: #55607E; }
.mark { position: absolute; left: 10px; right: 10px; top: 0; border-radius: 18px; background: #E3EBFF; transition: transform .45s cubic-bezier(.3, 1.35, .5, 1), height .3s, left .3s; } .still { transition: none; }
.make { position: relative; flex: none; min-height: 50px; margin: 0 0 9px; display: flex; align-items: center; justify-content: center; gap: 9px; border-radius: 20px; background: linear-gradient(160deg, #3F70FA, #2152F3 55%, #1237C4); color: #fff; font-size: 15px; font-weight: 600; box-shadow: 0 10px 18px -10px rgba(33,82,243,.9); transition: transform .2s cubic-bezier(.3, 1.8, .5, 1); }
.plus { display: flex; } .icon, .plus { transition: transform .12s; }
.more { position: relative; display: grid; gap: 2px; margin: 0 0 4px 23px; padding-left: 12px; border-left: 2px solid #E3EBFF; }
.more a { min-height: 40px; display: flex; align-items: center; gap: 10px; padding: 0 12px; border-radius: 14px; color: #55607E; font-size: 14px; font-weight: 500; transition: color .25s, background .2s; } .more a[aria-current] { color: #1237C4; font-weight: 600; }
.count { min-width: 22px; box-sizing: border-box; padding: 2px 7px; border-radius: 99px; background: #E3EBFF; color: #1237C4; font-size: 12px; line-height: 18px; font-weight: 600; text-align: center; } [aria-current] .count { background: #fff; } .count.bad { background: #FFD9DF; color: #9C1238; }
.turn { transform: rotate(90deg); transition: transform .3s cubic-bezier(.3, 1.5, .5, 1); } .turn.open { transform: rotate(-90deg); }
@media (hover: hover) { .tab:not([data-on]):hover, .more a:not([data-on]):hover { background: #F1F5FF; color: #1237C4; } .make:hover { transform: translateY(-2px); } }
.tab:active .icon, .make:active .plus { transform: scale(.86); }
.tapped .plus > * { animation: turn .45s cubic-bezier(.3, .7, .3, 1); } .tapped { animation: press .45s cubic-bezier(.3, .7, .3, 1); }
.tapped::after { content: ''; position: absolute; inset: -2px; border-radius: 22px; border: 2px solid #2152F3; animation: ring .6s ease-out both; }
@keyframes press { 0% { transform: scale(.95); } 50% { transform: scale(1.03); } 100% { transform: none; } }
@keyframes ring { from { opacity: .6; } to { opacity: 0; transform: scale(1.06, 1.25); } }
@keyframes turn { from { transform: rotate(-90deg); } to { transform: none; } }
@media (prefers-reduced-motion: reduce) { .mark, .make, .icon, .plus, .turn, .tapped, .tapped .plus > *, .tapped::after { transition: none; animation: none; } .tapped::after { content: none; } .make:hover { transform: none; } }
</style>
