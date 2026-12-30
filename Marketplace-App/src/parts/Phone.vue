<template>
	<div class="u q">
		<div ref="page" class="scroll" :class="{ 'tabs-below': !$slots.foot }">
			<header class="top"><slot name="head"><a v-if="back" :href="back" class="back" aria-label="Back"><Icon name="back" :size="24" bold /></a><h1 :class="{ big: !back }">{{ title }}</h1></slot><slot name="top" /></header>
			<div class="sky" :class="{ bare: !$slots.hero }"><div class="glow" aria-hidden="true" /><div v-if="$slots.hero" class="hero"><slot name="hero" /></div></div>
			<main class="sheet"><slot /></main>
		</div>
		<div v-if="$slots.foot" class="foot"><slot name="foot" /></div><TabBar v-else />
		<Transition name="rise"><Plan v-if="plan.open" /></Transition>
	</div>
</template>

<script setup>
// The frame of every phone page: a blue sky (its `hero` is optional) and a white sheet over it.
// A swipe sideways goes to the tab next door; on a page opened from another, a swipe from the left edge goes back.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { plan } from '../drafts'
import { buzz, calm, follow } from '../gesture'
import { go } from '../router'
import { tabsOf } from '../travel'
import Icon from './Icon.vue'
import Plan from './Plan.vue'
import TabBar from './TabBar.vue'
const props = defineProps({ title: String, back: String })
const page = ref()
const path = useRoute().path, tabs = tabsOf(path)
const tab = tabs.indexOf(path)
// Anything that is swiped or scrolled sideways itself keeps its own movement.
const free = (el) => { for (let x = el; x && x !== page.value; x = x.parentElement) if (x.matches('[data-swipe], [role="dialog"], input, textarea, select') || (x.scrollWidth > x.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(x).overflowX))) return false; return true }
const next = (d) => (tab >= 0 ? tabs[tab + (d < 0 ? 1 : -1)] : d > 0 ? props.back : '')
let stop
onMounted(() => {
	const el = page.value
	const rest = () => { el.style.transition = calm() ? '' : 'transform .32s cubic-bezier(.2, .9, .3, 1)'; el.style.transform = '' }
	stop = follow(el, {
		may: (e) => (tab >= 0 ? free(e.target) : !!props.back && e.clientX < 32),
		start: () => { el.style.transition = '' },
		move: (d) => { if (!calm()) el.style.transform = `translateX(${next(d) ? (tab >= 0 ? d * .45 : Math.max(0, d)) : d * .12}px)` },
		end: (d, speed) => {
			const to = next(d)
			if (!to || !(Math.abs(d) > 90 || (Math.abs(d) > 30 && Math.abs(speed) > .45 && speed * d > 0))) return rest()
			buzz()
			go(to).then((opened) => { if (!opened) rest() })
		}
	})
})
onBeforeUnmount(() => stop?.())
</script>
