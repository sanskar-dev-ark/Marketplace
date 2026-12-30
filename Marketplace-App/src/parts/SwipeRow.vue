<template>
	<div v-if="off"><slot /></div>
	<div v-else ref="row" class="swipe" data-swipe>
		<div v-for="[side, x] in [['r', right], ['l', left]]" :key="side" aria-hidden="true" class="under" :class="[side, x?.tone, { ready: ready === side, shown: way === side }]"><span v-if="x"><Icon :name="x.icon" :size="22" bold />{{ x.label }}</span></div>
		<div ref="over" class="over" :class="{ hint }"><slot /></div>
	</div>
</template>

<script setup>
// A row that is swiped: `right` is what a swipe to the right does, `left` a swipe to the left: { icon, label, tone, keep, go }.
// With `keep` the row stays in the list and comes back, as it does when `go` gives false. Every action is also a button somewhere, for those who do not swipe.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { buzz, calm, follow } from '../gesture'
import Icon from './Icon.vue'
const props = defineProps({ left: Object, right: Object, off: Boolean, hint: Boolean }) // hint: moves a little at first, to show it can
const row = ref(), over = ref(), ready = ref(''), way = ref('')
const FAR = 92
let stop
const slide = (x, ms) => { over.value.style.transition = ms && !calm() ? `transform ${ms}ms cubic-bezier(.2, 1.1, .35, 1)` : 'none'; over.value.style.transform = x ? `translateX(${x})` : '' }
onMounted(() => {
	if (props.off) return
	stop = follow(row.value, {
		start: () => { over.value.classList.remove('hint') },
		move: (d) => {
			const side = d > 0 ? 'r' : 'l', does = d > 0 ? props.right : props.left
			way.value = side
			slide(`${does ? (Math.abs(d) > FAR ? d * .5 + Math.sign(d) * FAR * .5 : d) : d * .12}px`)
			const now = does && Math.abs(d) > FAR ? side : ''
			if (now && now !== ready.value) buzz()
			ready.value = now
		},
		end: (d) => {
			const does = ready.value && (d > 0 ? props.right : props.left)
			ready.value = ''
			if (!does) return slide('', 340)
			if (does.keep) { slide('', 340); return does.go() }
			slide(d > 0 ? '110%' : '-110%', 220)
			setTimeout(() => { if (does.go() === false && over.value) slide('', 340) }, calm() ? 0 : 190)
		}
	})
})
onBeforeUnmount(() => stop?.())
</script>

<style scoped>
.swipe { position: relative; border-radius: 22px; touch-action: pan-y; } .over { position: relative; z-index: 1; user-select: none; -webkit-user-select: none; }
.under { position: absolute; inset: 1px; border-radius: 22px; display: flex; align-items: center; padding: 0 22px; color: #fff; background: #2152F3; visibility: hidden; } .under.shown { visibility: visible; } .under.l { justify-content: flex-end; } .under.red { background: #C81E3C; } .under.green { background: #067A52; } .under.grey { background: #43507A; }
.under span { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 13px; font-weight: 600; opacity: .8; transform: scale(.88); transition: transform .28s cubic-bezier(.3, 1.8, .5, 1), opacity .15s; } .under.ready span { opacity: 1; transform: scale(1.12); }
@media (prefers-reduced-motion: no-preference) { .hint { animation: nudge 1.1s .9s ease-in-out; } @keyframes nudge { 30% { transform: translateX(-22px); } 65% { transform: translateX(14px); } } }
</style>
