<template>
	<div>
		<div class="head" style="margin-top: 0; margin-bottom: 10px"><h2>When</h2></div>
		<Seg :model-value="draft.when" label="When" :options="[['now', 'Now'], ['later', 'Schedule']]" @update:model-value="put({ when: $event })" />
		<div v-if="draft.when === 'later'" class="card box">
			<div class="line"><button type="button" class="step" aria-label="Earlier days" :disabled="from <= today" @click="move(-14)"><Icon name="back" :size="17" bold /></button><label class="range">{{ shortDay(from) }} to {{ shortDay(addDays(from, 13)) }}<Icon name="calendar" :size="15" /><input type="date" aria-label="Choose another day" :min="today" :max="last" :value="draft.day" @click="open" @change="$event.target.value && pick($event.target.value)"></label><button type="button" class="step" aria-label="Later days" :disabled="addDays(from, 14) > last" @click="move(14)"><Icon name="next" :size="17" bold /></button></div>
			<div class="days" role="group" aria-label="Day"><span v-for="n in 7" :key="n" aria-hidden="true">{{ DAYS[weekday(addDays(from, n - 1))].slice(0, 3) }}</span><button v-for="x in days" :key="x.day" type="button" :aria-pressed="x.day === draft.day" :aria-label="`${longDay(x.day)}${x.n ? `, ${x.n} planned` : ''}`" :disabled="x.day > last" :class="{ now: x.day === today }" @click="pick(x.day)">{{ +x.day.slice(8) }}<i v-if="x.n" /></button></div>
			<p role="status" class="soft">{{ note }}</p>
			<div class="times" role="group" aria-label="Time"><button v-for="[time, name] in TIMES" :key="time" type="button" :aria-pressed="time === draft.time" :disabled="gone(time)" @click="put({ time })"><small>{{ name }}</small>{{ clockTime(time) }}</button><label :class="{ on: own }"><small>{{ own ? 'Your time' : 'Other' }}</small>{{ own ? clockTime(draft.time) : 'Choose' }}<input type="time" aria-label="Choose another time" :value="draft.time" @click="open" @change="$event.target.value && put({ time: $event.target.value })"></label></div>
		</div>
	</div>
</template>

<script setup>
// Now, or a day and a time. Two weeks are in view, with a dot on the days that already have a post; the dates above them open the device's own calendar.
import { computed, ref, watch } from 'vue'
import { draft, put } from '../editor'
import { DAYS, addDays, clock, clockTime, dateOf, daysBetween, longDay, posts, shortDay, statusOf, today, weekday } from '../store'
import Icon from './Icon.vue'
import Seg from './Seg.vue'
const TIMES = [['07:30', 'Morning'], ['12:30', 'Midday'], ['18:00', 'Evening'], ['20:30', 'Night']]
const last = computed(() => addDays(today.value, 364))
const from = ref(today.value)
const move = (n) => { from.value = addDays(from.value, n) }
watch(() => draft.value?.day, (day) => { if (day && day >= today.value) from.value = addDays(today.value, Math.floor(daysBetween(today.value, day) / 14) * 14) }, { immediate: true })
const on = (day) => posts.value.filter((p) => p.day === day && p.id !== draft.value.id && statusOf(p) !== 'draft')
const days = computed(() => Array.from({ length: 14 }, (_, i) => { const day = addDays(from.value, i); return { day, n: on(day).length } }))
const own = computed(() => !TIMES.some(([time]) => time === draft.value.time))
const past = (day, time) => dateOf(day, time) <= clock.now
const gone = (time) => past(draft.value.day, time)
/** Today with a time that has passed moves on to the next one of the day. */
function pick(day) { const time = past(day, draft.value.time) ? TIMES.find(([x]) => !past(day, x))?.[0] : ''; put({ day, ...(time && { time }) }) }
const note = computed(() => { const all = on(draft.value.day), one = all[0]; return one ? `Also that day: ${one.title}${one.time ? `, ${clockTime(one.time)}` : ''}${all.length > 1 ? ` and ${all.length - 1} more` : ''}` : draft.value.planned ? 'Nothing else that day' : 'Your next free day' })
/** With a mouse, a press on the field itself does not open its calendar. */
const open = (event) => { try { event.currentTarget.showPicker() } catch { /* the field opens on its own, or can be typed in */ } }
</script>

<style scoped>
.box { margin-top: 12px; padding: 10px 12px 14px; }
.line { display: flex; align-items: center; justify-content: space-between; } .step { width: 44px; height: 40px; border: 0; background: none; color: inherit; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; } .step:disabled { opacity: .3; cursor: default; }
label { position: relative; cursor: pointer; } label input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 16px; } label:has(input:focus-visible) { outline: 2px solid #2152F3; outline-offset: 2px; } .range { min-height: 40px; padding: 0 10px; border-radius: 10px; display: inline-flex; align-items: center; gap: 7px; font-size: 14px; font-weight: 600; }
.days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px 0; justify-items: center; } .days span { font-size: 12px; color: #5A5E69; padding: 2px 0 4px; }
.days button { position: relative; width: 44px; max-width: 100%; height: 44px; padding: 0; border: 0; border-radius: 14px; background: none; color: inherit; font: 600 15px 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer; transition: background-color .15s, color .15s; } .days button.now { color: #2152F3; } .days button:disabled { opacity: .3; cursor: default; } .days i { position: absolute; left: 50%; bottom: 6px; width: 5px; height: 5px; margin-left: -2.5px; border-radius: 50%; background: #E1306C; } .days button[aria-pressed="true"] { background: #2152F3; color: #fff; } .days [aria-pressed="true"] i { background: #fff; } @media (hover: hover) { .days button:not(:disabled):not([aria-pressed="true"]):hover { background: #EDF1FF; } }
p { margin: 6px 4px 12px; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.times { display: grid; grid-template-columns: repeat(auto-fit, minmax(56px, 1fr)); gap: 6px; } .times button, .times label { box-sizing: border-box; min-width: 0; min-height: 50px; padding: 4px 0; border: 1.5px solid #DDE2EE; border-radius: 13px; background: #fff; color: inherit; font: 600 13px/1.3 'Geist', 'Inter', system-ui, sans-serif; letter-spacing: -.02em; display: flex; flex-direction: column; align-items: center; justify-content: center; white-space: nowrap; cursor: pointer; transition: background-color .15s, border-color .15s; } .times small { font-weight: 400; font-size: 11.5px; letter-spacing: 0; color: #5A5E69; } .times button:disabled { opacity: .4; cursor: default; } .times [aria-pressed="true"], .times .on { border-color: #2152F3; background: #EDF1FF; color: #1237C4; }
</style>
