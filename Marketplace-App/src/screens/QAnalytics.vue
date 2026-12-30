<template>
	<Phone title="Insights"><template #top><span class="soft" style="font-size: 15px">Last 30 days</span></template>
		<template #hero>
			<div ref="face" data-swipe class="face"><Transition :name="back ? 'before' : 'after'" mode="out-in"><div :key="s.measure"><span class="soft">{{ NAMES[s.measure] }}</span><span class="sum"><b><Num :v="num(all[s.measure].v)" /></b><span v-if="all[s.measure].change" class="change"><Icon :name="all[s.measure].change > 0 ? 'up' : 'down'" :size="13" /><Num :v="Math.abs(all[s.measure].change) + '%'" /></span></span></div></Transition>
				<div aria-hidden="true" class="dots"><i v-for="k in ORDER" :key="k" :class="{ on: k === s.measure }" /></div></div>
			<Chart :values="line(s.measure, s.net)" :name="NAMES[s.measure]" :posts="withNumbers" :height="132" small light />
		</template>
		<Measures :model-value="s.measure" :list="ORDER.map((i) => all[i])" look="tiles" @update:model-value="show" />
		<div role="group" aria-label="Network" class="nf"><button v-for="n in ['all', 'fb', 'ig', 'li']" :key="n" type="button" :aria-label="n === 'all' ? null : NETWORK[n]" :aria-pressed="s.net === n" @click="s.net = n"><Net v-if="n !== 'all'" :n="n" :size="26" /><template v-else>All</template></button></div>
		<div class="head"><h2>Posts</h2></div>
		<div class="card" style="padding: 4px 16px"><a v-for="(p, i) in rows" :key="p.id" :href="`/results/post?id=${p.id}`" class="row" :style="{ borderTop: i ? '1px solid #E3EBFF' : 0 }"><Design :data-art="p.id" :d="p.design" square style="width: 54px; flex: none; border-radius: 14px" /><span class="grow"><span class="name">{{ p.title }}</span><span class="soft">{{ shortDay(p.day) }}</span><span v-if="p.stats" class="track"><i v-fill="'width'" :style="{ width: (stat(p, s.measure, s.net) / most) * 100 + '%' }" /></span></span><b v-if="p.stats"><Num :v="num(stat(p, s.measure, s.net))" /></b><Status v-else :post="p" /></a><p v-if="!rows.length" class="none">Posts show here after you publish.</p></div>
		<a href="/comments" class="card more"><Icon name="comments" :size="20" class="soft" /><span class="grow">Comments</span><span v-if="fresh.length" class="soft">{{ fresh.length }} to answer</span><Icon name="next" :size="20" class="soft" /></a>
		<p class="soft" style="font-size: 14px; margin: 16px 0 0">{{ NOTE }}</p>
	</Phone>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { buzz, follow } from '../gesture'
import { NAMES, NOTE, inWindow, line, num, s, stat, totals, withNumbers } from '../insights'
import { NETWORK, fresh, shortDay } from '../store'
import Chart from '../parts/Chart.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Measures from '../parts/Measures.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import Status from '../parts/Status.vue'
const ORDER = [5, 0, 1, 3]
if (!ORDER.includes(s.measure)) s.measure = 5
const all = computed(() => totals(s.net))
const rows = computed(() => inWindow.value.filter((p) => s.net === 'all' || p.nets.includes(s.net)).toReversed())
const most = computed(() => Math.max(1, ...rows.value.map((p) => stat(p, s.measure, s.net))))
const back = ref(false), face = ref()
const show = (m) => { back.value = ORDER.indexOf(m) < ORDER.indexOf(s.measure); s.measure = m }
let stop
onMounted(() => { stop = follow(face.value, {
	start: () => { face.value.style.transition = 'none' },
	move: (d) => { face.value.style.transform = `translateX(${d * .35}px)` },
	end: (d, speed) => {
		face.value.style.transition = 'transform .3s cubic-bezier(.2, 1.2, .35, 1)'
		face.value.style.transform = ''
		if (Math.abs(d) < 45 && Math.abs(speed) < .5) return
		buzz()
		const at = ORDER.indexOf(s.measure), n = d < 0 ? 1 : -1
		show(ORDER[(at + n + 4) % 4])
		back.value = n < 0
	}
}) })
onBeforeUnmount(() => stop?.())
</script>

<style scoped>
.face { position: relative; padding-bottom: 14px; touch-action: pan-y; user-select: none; -webkit-user-select: none; } .sum { display: flex; align-items: center; gap: 12px; } .sum b { font: 700 54px/1.05 var(--display); letter-spacing: -.05em; } .change { display: inline-flex; align-items: center; gap: 4px; padding: 4px 11px; border-radius: 99px; background: #fff; color: #1237C4; font-size: 15px; font-weight: 700; }
.dots { position: absolute; right: 0; top: 10px; display: flex; gap: 5px; } .dots i { width: 7px; height: 7px; border-radius: 9px; background: rgba(255,255,255,.45); transition: width .3s cubic-bezier(.3, 1.45, .5, 1), background-color .2s; } .dots .on { width: 22px; background: #fff; }
.nf { display: flex; gap: 10px; margin-top: 16px; } .nf button { flex: 1; height: 50px; padding: 0; border: 0; border-radius: 17px; background: #fff; box-shadow: var(--lift); color: #0D1533; font-size: 16px; font-weight: 700; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background-color .2s, color .2s, transform .25s cubic-bezier(.3, 1.8, .5, 1); } .nf button:active { transform: scale(.92); } .nf [aria-pressed="true"] { background: #C9D8FF; color: #1237C4; box-shadow: inset 0 0 0 2px #2152F3; }
.more { display: flex; align-items: center; gap: 12px; min-height: 54px; box-sizing: border-box; margin-top: 14px; padding: 0 16px; font-weight: 500; } .more .soft { font-size: 15px; font-weight: 400; }
.row { display: flex; align-items: center; gap: 13px; padding: 12px 0; line-height: 1.3; } .row .name { display: block; font-weight: 600; } .row .soft { font-size: 14px; } .row b { font: 700 19px var(--display); } .track { display: block; height: 6px; margin-top: 6px; border-radius: 9px; background: #E3EBFF; } .track i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, #7FA6FF, #2152F3); }
.after-enter-active, .after-leave-active, .before-enter-active, .before-leave-active { transition: opacity .14s, transform .16s; } .after-enter-from, .before-leave-to { opacity: 0; transform: translateX(34px); } .after-leave-to, .before-enter-from { opacity: 0; transform: translateX(-34px); }
@media (prefers-reduced-motion: reduce) { .dots i, .nf button, .after-enter-active, .after-leave-active, .before-enter-active, .before-leave-active { transition: none; } }
</style>
