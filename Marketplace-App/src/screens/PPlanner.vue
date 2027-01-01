<template>
	<Web title="Calendar">
		<template #top>
			<div style="display: flex; align-items: center; gap: 2px"><button type="button" class="btn quiet icon" :aria-label="`Previous ${unit}`" @click="step(-1)"><Icon name="back" /></button><span style="font-weight: 500; min-width: 118px; text-align: center">{{ range }}</span><button type="button" class="btn quiet icon" :aria-label="`Next ${unit}`" @click="step(1)"><Icon name="next" /></button><button v-if="!here" type="button" class="btn" @click="day = today">Today</button></div>
			<div class="end" style="display: flex; flex-wrap: wrap; gap: 10px"><select v-model="only" class="field" :class="{ set: only }" aria-label="Show" style="width: auto"><option value="">All posts</option><optgroup label="Status"><option v-for="k in ['sched', 'done', 'draft', 'err']" :key="k" :value="k">{{ STATUS[k] }}</option></optgroup><optgroup label="Network"><option v-for="(name, n) in NETWORK" :key="n" :value="n">{{ name }}</option></optgroup></select><button data-create type="button" class="btn" :aria-pressed="view.tray" @click="view.tray = !view.tray || !!sel; sel = ''"><Icon name="pen" :size="15" />Drafts<span class="soft">{{ drafts.length }}</span></button><Seg v-model="view.is" label="View" :options="[['month', 'Month'], ['week', 'Week'], ['list', 'List']]" /></div>
		</template>
		<div style="flex: 1; display: flex; flex-wrap: wrap; align-items: stretch">
			<main style="flex: 1 1 560px; min-width: 0; background: #fff">
				<div v-if="view.is === 'week'" style="overflow-x: auto; height: 100%"><div class="week"><section v-for="(d, i) in week" :key="d" :aria-label="longDay(d)" :class="{ over: aim === d }" :style="{ background: d === today ? '#F8FAFF' : '#fff' }" v-on="drop(d)">
					<header><span>{{ DAYS[i].slice(0, 3) }} <b :class="{ now: d === today }">{{ +d.slice(8) }}</b></span><button v-if="d >= today" data-create type="button" class="btn quiet icon plus" :aria-label="`Add a post on ${longDay(d)}`" @click="addTo(d)"><Icon name="plus" :size="16" /></button></header>
					<button v-for="p in on(d)" :key="p.id" type="button" class="post" :aria-label="`${p.title}, ${STATUS[statusOf(p)]}${p.time ? `, ${clockTime(p.time)}` : ''}`" :aria-pressed="sel === p.id" :draggable="canEdit(p)" @dragstart="lift(p, $event)" @dragend="aim = ''" @click="sel = p.id"><Design :d="p.design" square style="width: 100%" /><span class="body"><span class="name">{{ p.title }}</span><span class="line"><span class="at" :class="statusOf(p)"><Icon v-if="MARK[statusOf(p)]" :name="MARK[statusOf(p)]" :size="13" bold />{{ atOf(p) }}</span><span class="nets"><Net v-for="n in p.nets" :key="n" :n="n" :size="15" /></span></span></span></button>
				</section></div></div>
				<div v-else-if="view.is === 'month'" style="overflow-x: auto"><div class="month"><div v-for="d in DAYS" :key="d" class="dow">{{ d.slice(0, 3) }}</div><div v-for="d in month" :key="d" class="cell" :class="{ over: aim === d }" :style="{ background: d === today ? '#F8FAFF' : '#fff' }" v-on="drop(d)"><b :class="{ now: d === today }" :style="{ color: d.slice(0, 7) === day.slice(0, 7) || d === today ? null : '#8E929D' }">{{ +d.slice(8) }}</b><button v-if="d >= today" type="button" class="btn quiet icon plus more" :aria-label="`Add a post on ${longDay(d)}`" @click="addTo(d)"><Icon name="plus" :size="16" /></button><div class="thumbs"><button v-for="p in on(d)" :key="p.id" type="button" :aria-label="`${p.title}, ${STATUS[statusOf(p)]}`" :aria-pressed="sel === p.id" :draggable="canEdit(p)" @dragstart="lift(p, $event)" @dragend="aim = ''" @click="sel = p.id"><Design :d="p.design" square style="width: 58px; border-radius: 6px" /><small :class="statusOf(p)">{{ atOf(p) }}</small></button></div></div></div></div>
				<div v-else style="padding: 8px clamp(16px, 2.5vw, 28px) 40px"><template v-for="d in monthDays" :key="d"><h2 style="margin: 24px 0 4px; font-size: 15px">{{ longDay(d) }}</h2><button v-for="p in on(d)" :key="p.id" type="button" class="item" :aria-pressed="sel === p.id" @click="sel = p.id"><Design :d="p.design" square style="width: 44px; flex: none; border-radius: 6px" /><span class="grow" style="font-weight: 500">{{ p.title }}</span><span class="nets"><Net v-for="n in p.nets" :key="n" :n="n" :size="18" /></span><span class="soft" style="width: 74px">{{ clockTime(p.time) }}</span><Status :post="p" /></button></template><p v-if="!monthDays.length" class="none">No posts in {{ monthOf(day) }}{{ only ? ' with this filter' : '' }}.</p></div>
			</main>
			<aside v-if="p" :key="p.id" aria-label="Post details"><div style="display: flex; align-items: center; justify-content: space-between"><Status :post="p" /><button type="button" class="btn quiet icon" aria-label="Close details" @click="sel = ''"><Icon name="close" /></button></div>
				<Design :d="p.design" fit style="width: 100%; border-radius: 10px" /><div style="font-size: 16px; font-weight: 600; line-height: 1.35">{{ p.title }}</div>
				<div v-if="canEdit(p) && p.status !== 'err'" style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 10px"><div><label class="label" for="day">Day</label><input id="day" class="field" type="date" :min="today" :value="p.day" @change="$event.target.value && move(p, $event.target.value)"></div><div><label class="label" for="time">Time</label><input id="time" class="field" type="time" :value="p.time" @change="$event.target.value && move(p, p.day, $event.target.value)"></div></div>
				<div v-else class="soft">{{ whenOf(p) }}</div>
				<div style="border-top: 1px solid #E3E4E9"><div v-for="a in goesTo(p)" :key="a.id" class="to"><Net :n="a.n" :size="22" /><span class="grow">{{ a.name }}<span v-if="resultOf(p, a)?.status === 'failed'" class="bad" style="display: block; font-size: 13px">{{ resultOf(p, a).message || 'Failed' }}</span></span><a v-if="resultOf(p, a)?.url" :href="resultOf(p, a).url" target="_blank" rel="noopener noreferrer" class="blue">Open</a></div></div>
				<div style="display: flex; gap: 8px"><template v-if="canEdit(p)"><button v-if="p.status === 'err'" type="button" class="btn main grow" @click="retry(p)">Try again</button><button v-if="p.status === 'draft'" type="button" class="btn main grow" @click="planDraft(p)">Schedule</button><button type="button" class="btn grow" :class="{ dark: p.status !== 'draft' }" @click="editPost(p)">{{ p.status === 'draft' ? 'Edit' : 'Edit post' }}</button><button type="button" class="btn bad" style="color: #B42318" @click="remove(p)">Delete</button></template><template v-else><a :href="`/results/post?id=${p.id}`" class="btn dark grow">See insights</a><button data-create type="button" class="btn" @click="again(p)">Post again</button></template></div>
			</aside>
			<aside v-else-if="view.tray" aria-label="Drafts"><div style="display: flex; align-items: center; justify-content: space-between"><h2>Drafts</h2><button type="button" class="btn quiet icon" aria-label="Close drafts" @click="view.tray = false"><Icon name="close" /></button></div><Tip id="plan" style="margin: -10px 0 0">Drag a draft to a day.</Tip>
				<div v-for="x in drafts" :key="x.id" class="waiting" draggable="true" @dragstart="lift(x, $event, true)" @dragend="aim = ''"><button type="button" class="pick" @click="sel = x.id"><Design :d="x.design" square style="width: 52px; flex: none; border-radius: 8px" /><span class="grow"><span style="display: block; font-weight: 500">{{ x.title }}</span><span class="soft" style="font-size: 13px">{{ noteOf(x) }}</span></span></button><button type="button" class="btn" @click="planDraft(x)">Schedule</button></div>
				<p v-if="!drafts.length" class="none" style="padding: 20px 0">No drafts yet. Press “Save draft” while making a post.</p><a href="/drafts" class="blue">All drafts</a></aside>
		</div>
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { goesTo, resultOf } from '../accounts'
import { again, editPost, move, remove, retry, say } from '../actions'
import { grid, monday } from '../calendar'
import { addTo, drafts, noteOf, planDraft } from '../drafts'
import { DAYS, NETWORK, STATUS, addDays, canEdit, clockTime, dateOf, isoDay, longDay, monthOf, postById, posts, remember, shortDay, statusOf, today, whenOf } from '../store'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Seg from '../parts/Seg.vue'
import Status from '../parts/Status.vue'
import Web from '../parts/Web.vue'

const asked = postById(useRoute().query.post)
const view = remember('calendar', { is: 'week', tray: false })
const day = ref(asked?.day ?? today.value) // any day of the week or month on screen
const only = ref('') // one status or one network
const sel = ref(asked?.id ?? '')
const p = computed(() => posts.value.find((x) => x.id === sel.value))
const unit = computed(() => (view.is === 'week' ? 'week' : 'month'))
const week = computed(() => Array.from({ length: 7 }, (_, i) => addDays(monday(day.value), i)))
const month = computed(() => grid(day.value))
const on = (d) => posts.value.filter((x) => x.day === d && (!only.value || statusOf(x) === only.value || x.nets.includes(only.value)))
/** The time, or what matters more than the time. */
const MARK = { done: 'check', err: 'close', draft: 'pen', now: 'send' }
const atOf = (x) => (statusOf(x) === 'err' ? 'Failed' : statusOf(x) === 'draft' ? 'Draft' : clockTime(x.time))
const monthDays = computed(() => month.value.filter((d) => d.slice(0, 7) === day.value.slice(0, 7) && on(d).length))
const range = computed(() => (unit.value === 'week' ? `${shortDay(week.value[0])} to ${shortDay(week.value[6])}` : `${monthOf(day.value)} ${day.value.slice(0, 4)}`))
const here = computed(() => (unit.value === 'week' ? week.value.includes(today.value) : today.value.slice(0, 7) === day.value.slice(0, 7)))
function step(n) { if (unit.value === 'week') day.value = addDays(day.value, 7 * n); else { const d = dateOf(day.value.slice(0, 8) + '01'); d.setMonth(d.getMonth() + n); day.value = isoDay(d) } }

// A post can be dragged to another day.
let held = null
let tray = false // taken from the list of drafts: it still needs a time
const aim = ref('')
const lift = (post, e, from = false) => { held = post; tray = from; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', post.title) }
const drop = (d) => ({ dragover: (e) => { if (held) { e.preventDefault(); aim.value = d } }, drop: (e) => { e.preventDefault(); aim.value = ''; if (held && tray) { if (d < today.value) say('Please choose a day that is still to come.', null, true); else planDraft(held, d) } else if (held) { sel.value = held.id; move(held, d) } held = null } })
</script>

<style scoped>
b { font-weight: 600; } .week { min-width: 840px; height: 100%; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); } section { min-height: 600px; padding: 10px 7px; display: flex; flex-direction: column; gap: 8px; } section + section { border-left: 1px solid #E3E4E9; } section header { display: flex; align-items: center; justify-content: space-between; padding: 0 3px; color: #5A5E69; min-height: 32px; } header b { color: #101114; } .plus { width: 30px !important; min-height: 30px !important; } .over { box-shadow: inset 0 0 0 2px #2152F3; }
.now { display: inline-flex; align-items: center; justify-content: center; min-width: 24px; height: 24px; border-radius: 99px; background: #2152F3; color: #fff !important; }
.post { width: 100%; padding: 0; overflow: hidden; border: 1px solid #DADCE3; box-shadow: 0 2px 6px -2px rgba(16,17,20,.14); border-radius: 11px; background: #fff; color: #101114; font-size: 13px; line-height: 1.35; text-align: left; cursor: pointer; display: block; flex: none; } .post[aria-pressed="true"] { border-color: #2152F3; box-shadow: 0 0 0 1px #2152F3; } .body { display: block; padding: 9px 10px 10px; } .name { font-weight: 500; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; } .line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 5px 8px; margin-top: 7px; } .at { display: inline-flex; align-items: center; gap: 4px; color: #5A5E69; white-space: nowrap; } .at.done { color: #0B6B43; } .at.err { color: #B42318; } .at.draft { color: #1B43C9; } .set { border-color: #2152F3; background-color: #EDF1FF; }
.month { min-width: 700px; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); } .dow { padding: 10px; color: #5A5E69; border-bottom: 1px solid #E3E4E9; } .cell { min-height: 128px; padding: 8px; box-sizing: border-box; border-bottom: 1px solid #E3E4E9; border-right: 1px solid #E3E4E9; } .thumbs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; } .thumbs button { width: 58px; padding: 0; border: 0; border-radius: 6px; background: none; color: inherit; text-align: left; cursor: pointer; } .thumbs [aria-pressed="true"] { outline: 2px solid #2152F3; outline-offset: 2px; } .thumbs small { font-size: 12px; white-space: nowrap; } small.done { color: #0B6B43; } small.err { color: #B42318; } small.draft { color: #1B43C9; }
.cell { position: relative; } .more { position: absolute; top: 4px; right: 4px; opacity: 0; } .cell:hover .more, .more:focus-visible { opacity: 1; } .waiting { display: flex; align-items: center; gap: 8px; padding: 8px; border: 1px solid #E3E4E9; border-radius: 12px; background: #fff; cursor: grab; } .pick { flex: 1; min-width: 0; display: flex; align-items: center; gap: 11px; padding: 0; border: 0; background: none; color: #101114; font-size: 14px; line-height: 1.35; text-align: left; cursor: inherit; }
.item { width: 100%; display: flex; align-items: center; gap: 14px; padding: 10px 4px; border: 0; border-bottom: 1px solid #E3E4E9; background: none; color: #101114; font-size: 14px; text-align: left; cursor: pointer; } .item[aria-pressed="true"] { background: #F3F6FF; }
aside { background: #fff; flex: 0 1 316px; min-width: 280px; box-sizing: border-box; border-left: 1px solid #E3E4E9; padding: 18px; display: flex; flex-direction: column; gap: 16px; } .to { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #E3E4E9; }
</style>
