<template>
	<div>
		<div ref="deck" class="deck" data-swipe @pointerenter="stop" @pointerleave="play">
			<a v-for="(p, k) in posts" :key="p.id" :href="`/results/post?id=${p.id}`" class="one" :class="{ held: !rank(k) && held, gone: gone === p.id }" :style="look(k, p)" :tabindex="rank(k) ? -1 : 0" :aria-hidden="rank(k) ? true : null">
				<Design :data-art="rank(k) ? null : p.id" :d="p.design" square class="art" />
				<span class="grow text"><span class="when"><Icon name="clock" :size="14" bold />{{ whenOf(p) }}</span><b>{{ p.title }}</b><span class="nets"><Net v-for="n in p.nets" :key="n" :n="n" :size="22" /></span></span>
			</a>
		</div>
		<div v-if="posts.length > 1" role="group" aria-label="Next posts" class="dots"><button v-for="(p, k) in posts" :key="p.id" type="button" :aria-label="p.title" :aria-pressed="k === i" @click="i = k; play()"><span /></button></div>
	</div>
</template>

<script setup>
// The next posts as a pile of cards. The front one is thrown aside, to either side, and goes to the back.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { buzz, calm, follow } from '../gesture'
import { whenOf } from '../store'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
const props = defineProps({ posts: { type: Array, required: true } })
const deck = ref(), i = ref(0), dx = ref(0), held = ref(false), gone = ref(''), side = ref(-1)
const n = computed(() => props.posts.length)
watch(n, () => { if (i.value >= n.value) i.value = 0 })
const rank = (k) => (k - i.value + n.value) % n.value
function look(k, p) {
	if (gone.value === p.id) return { transform: `translateX(${side.value * 125}%) rotate(${side.value * 13}deg)`, zIndex: 9, opacity: 0 }
	const r = rank(k)
	if (!r) return { transform: `translateX(${dx.value}px) rotate(${dx.value / 24}deg)`, zIndex: 8 }
	// The cards behind come forward as the front one is pulled away.
	const near = Math.max(0, r - Math.min(1, Math.abs(dx.value) / 160))
	return { transform: `translateY(${near * 13}px) scale(${1 - near * .065})`, zIndex: 8 - r, opacity: r > 2 ? 0 : 1 }
}
let timer, off, clear
function toss(way) {
	if (n.value < 2) return
	side.value = way
	gone.value = calm() ? '' : props.posts[i.value].id
	i.value = (i.value + 1) % n.value
	clearTimeout(clear)
	clear = setTimeout(() => { gone.value = '' }, 330)
}
const stop = () => clearInterval(timer)
const play = () => { stop(); if (!calm()) timer = setInterval(() => { if (!document.hidden && !held.value) toss(-1) }, 5000) }
onMounted(() => {
	play()
	off = follow(deck.value, {
		start: () => { held.value = true; stop() },
		move: (d) => { dx.value = n.value > 1 ? d : d * .2 },
		end: (d, speed) => { held.value = false; dx.value = 0; if (Math.abs(d) > 80 || Math.abs(speed) > .5) { buzz(); toss(d < 0 ? -1 : 1) } play() }
	})
})
onBeforeUnmount(() => { stop(); clearTimeout(clear); off?.() })
</script>

<style scoped>
.deck { position: relative; height: 172px; touch-action: pan-y; }
.one { position: absolute; left: 0; right: 0; top: 0; height: 146px; box-sizing: border-box; display: flex; gap: 16px; padding: 12px; border-radius: 26px; background: #fff; color: #0D1533; box-shadow: 0 18px 34px -18px rgba(6,20,84,.75); transition: transform .42s cubic-bezier(.25, 1.2, .4, 1), opacity .3s; user-select: none; -webkit-user-select: none; } .one.held { transition: none; } .one.gone { transition: transform .32s ease-out, opacity .32s; }
.art { width: 122px; flex: none; border-radius: 18px; } .text { display: flex; flex-direction: column; align-items: flex-start; padding: 4px 0; } .when { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px 4px 7px; border-radius: 99px; background: #E3EBFF; color: #1237C4; font-size: 13px; font-weight: 600; white-space: nowrap; }
b { margin-top: 8px; font: 700 18px/1.22 var(--display); letter-spacing: -.02em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; } .nets { margin-top: auto; }
.dots { display: flex; justify-content: center; margin: -4px 0 -14px; } .dots button { min-width: 28px; height: 44px; padding: 0 4px; border: 0; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; } .dots span { width: 7px; height: 7px; border-radius: 9px; background: rgba(255,255,255,.5); transition: width .3s cubic-bezier(.3, 1.45, .5, 1), background-color .25s; } .dots [aria-pressed="true"] span { width: 24px; background: #fff; }
@media (max-width: 350px) { .one { gap: 11px; padding: 10px; } .art { width: 104px; align-self: center; } .when { padding: 4px 8px 4px 5px; font-size: 12px; } }
@media (prefers-reduced-motion: reduce) { .one, .one.gone, .dots span { transition: none; } }
</style>
