<template>
	<Phone :title="done ? 'Posted' : p ? STATUS[statusOf(p)] : 'Post'" :back="route.query.day ? `/calendar/day?d=${p?.day || route.query.day}` : p?.status === 'draft' ? '/drafts' : done ? '/results' : '/home'">
		<template v-if="p" #hero><div class="show"><Player v-if="p.video" :key="p.id" :d="p.design" :video="p.video" class="film" /><div v-else class="float"><Design :data-art="p.id" class="lead" :d="p.design" fit /></div><h2>{{ p.title }}</h2><div class="soft">{{ whenOf(p) }}</div></div></template>
		<template v-if="p">
			<div v-for="[n, r] in bad" :key="n" role="status" class="fail"><span class="grow">{{ NETWORK[n] }}: {{ r.message || 'the post did not go out' }}</span></div>
			<div class="card" style="padding: 16px"><span class="soft">{{ done ? 'Posted to' : 'Posting to' }}</span><div class="where"><component :is="resultOf(p, a)?.url ? 'a' : 'span'" v-for="a in goesTo(p)" :key="a.id" :href="resultOf(p, a)?.url" target="_blank" rel="noopener noreferrer"><Net :n="a.n" :size="24" /><span>{{ a.name }}</span></component><span v-if="!goesTo(p).length" class="soft">Nowhere yet</span></div><p style="margin: 10px 0 0; white-space: pre-line; overflow-wrap: anywhere">{{ p.caption }}</p></div>
			<template v-if="p.stats">
				<div role="group" aria-label="Network" class="pick"><button v-for="n in ['all', ...Object.keys(p.stats)]" :key="n" type="button" :aria-pressed="net === n" @click="net = n"><Net v-if="n !== 'all'" :n="n" :size="24" /><template v-else>All</template></button></div>
				<div role="group" aria-label="Measure" class="ms"><button v-for="i in [5, 0, 1, 2, 3, 4]" :key="i" type="button" :aria-pressed="m === i" @click="m = i"><span class="soft">{{ NAMES[i] }}</span><b><Num :v="num(stat(p, i, net))" /></b></button></div>
				<div class="head"><h2>{{ NAMES[m] }}, day by day</h2></div>
				<div class="card" style="padding: 16px 14px 12px; display: flex; gap: 8px"><div v-for="x in bars" :key="x.day" class="bar"><div><b><Num :v="num(x.v)" /></b><i :key="m + net" v-fill="'height'" :style="{ height: (x.v / most) * 92 + 'px' }" /></div><span class="soft">{{ shortDay(x.day) }}</span></div></div>
				<template v-if="net === 'all' && Object.keys(p.stats).length > 1"><div class="head"><h2>{{ NAMES[m] }} by network</h2></div><div class="card" style="padding: 10px 16px"><div v-for="n in Object.keys(p.stats)" :key="n" style="display: flex; align-items: center; gap: 12px; padding: 7px 0"><Net :n="n" :size="28" /><span class="track"><i :key="m" v-fill="'width'" :style="{ width: (stat(p, m, n) / Math.max(1, stat(p, m))) * 100 + '%' }" /></span><b style="min-width: 44px; text-align: right"><Num :v="num(stat(p, m, n))" /></b></div></div></template>
			</template>
			<div v-else class="soft" style="margin-top: 32px; text-align: center"><span style="display: flex; justify-content: center; margin-bottom: 8px"><Icon name="results" :size="28" /></span>{{ done ? 'Insights from your own accounts are not collected yet' : 'Insights show here after it is published' }}</div>
			<template v-if="said.length"><div class="head"><h2>Comments</h2><a href="/comments" class="blue" style="padding: 10px 0; font-size: 15px">See all</a></div><div class="card" style="padding: 0 14px"><a v-for="(c, i) in said" :key="c.id" :href="`/comments/reply?id=${c.id}`" :style="{ display: 'flex', gap: '12px', padding: '12px 0', borderTop: i ? '1px solid #E3E4E9' : 0 }"><span class="ring" style="width: 36px; height: 36px; font-size: 15px">{{ c.who[0] }}</span><span class="grow"><b style="font-size: 15px">{{ c.who }}</b><span style="display: block">{{ c.text }}</span></span><Net :n="c.net" /></a></div></template>
		</template>
		<p v-else class="none">This post is not here any more.</p>
		<template v-if="p && can('create')" #foot>
			<div v-if="canEdit(p)" style="display: flex; gap: 10px"><button type="button" class="btn icon" style="width: 48px" aria-label="Delete post" @click="gone"><Icon name="trash" :size="20" /></button><button v-if="p.status === 'err'" type="button" class="btn grow" @click="retry(p)">Try again</button><button type="button" class="btn grow" :class="{ main: p.status !== 'draft' }" @click="editPost(p)">{{ p.status === 'draft' ? 'Edit' : 'Edit post' }}</button><button v-if="p.status === 'draft'" type="button" class="btn main grow" @click="planDraft(p)">Schedule</button></div>
			<button v-else-if="can('create')" type="button" class="btn dark all" @click="again(p)">Post again</button>
		</template>
	</Phone>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { goesTo, resultOf } from '../accounts'
import { again, editPost, remove, retry } from '../actions'
import { planDraft } from '../drafts'
import { NAMES, dayByDay, num, stat } from '../insights'
import { go } from '../router'
import { NETWORK, STATUS, can, canEdit, comments, postById, shortDay, statusOf, whenOf } from '../store'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import Player from '../parts/Player.vue'
const route = useRoute()
const p = computed(() => postById(route.query.id))
const done = computed(() => p.value && statusOf(p.value) === 'done')
const bad = computed(() => Object.entries(p.value?.results ?? {}).filter(([, r]) => r.status === 'failed'))
const said = computed(() => comments.value.filter((c) => c.post === p.value?.id && c.state !== 'hid'))
const m = ref(5)
const net = ref('all')
const bars = computed(() => dayByDay(p.value, m.value, net.value))
const most = computed(() => Math.max(1, ...bars.value.map((x) => x.v)))
const gone = () => { const day = p.value.day; remove(p.value); go(day ? `/calendar/day?d=${day}` : '/drafts') }
</script>

<style scoped>
/* The picture hangs in the blue and sways a little. */
.show { text-align: center; } .film { max-height: 46dvh; margin: 2px auto 16px; border-radius: 22px; } .float { display: inline-block; margin: 2px 0 16px; } .lead { height: 218px; max-width: 100%; border-radius: 24px; box-shadow: 0 26px 44px -20px rgba(4,14,66,.85); } .show h2 { font-size: 25px; line-height: 1.15; overflow-wrap: anywhere; } .show .soft { margin-top: 5px; }
@media (prefers-reduced-motion: no-preference) { .float { animation: sway 7s ease-in-out infinite; } @keyframes sway { 50% { transform: translateY(-6px) rotate(-1.2deg); } } }
b { font-weight: 600; } .where { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; } .where > :not(.soft) { max-width: 100%; box-sizing: border-box; min-height: 36px; display: inline-flex; align-items: center; gap: 8px; padding: 0 12px 0 6px; border-radius: 99px; background: #F1F5FF; font-size: 15px; font-weight: 500; } .where > * > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .fail { margin-top: 14px; padding: 12px 14px; border-radius: 14px; background: #FEECEA; color: #B42318; font-size: 15px; font-weight: 500; }
.pick, .ms { display: flex; gap: 8px; margin-top: 16px; } .pick button, .ms button { border: 0; border-radius: 18px; background: #fff; box-shadow: var(--lift); color: #0D1533; transition: transform .25s cubic-bezier(.3, 1.8, .5, 1); font-size: 14px; cursor: pointer; } .pick button { min-width: 52px; height: 44px; display: flex; align-items: center; justify-content: center; font-weight: 500; } :is(.pick, .ms) button:active { transform: scale(.94); } [aria-pressed="true"] { box-shadow: inset 0 0 0 2px #2152F3 !important; background: #EAF0FF !important; }
.ms { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 12px; } .ms button { min-width: 0; padding: 9px 11px; text-align: left; line-height: 1.4; } .ms b { display: block; font-family: var(--display); font-weight: 700; font-size: 22px; line-height: 1.3; letter-spacing: -.03em; }
.bar { flex: 1; min-width: 0; max-width: 60px; text-align: center; font-size: 12px; } .bar div { height: 122px; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; } .bar i { width: 24px; border-radius: 9px 9px 3px 3px; background: linear-gradient(#7FA6FF, #2152F3); } .bar > span { display: block; padding-top: 6px; border-top: 1px solid #E3E4E9; white-space: nowrap; }
.track { flex: 1; height: 8px; border-radius: 99px; background: #ECEDF1; } .track i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #7FA6FF, #2152F3); }
</style>
