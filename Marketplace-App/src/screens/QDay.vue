<template>
	<Phone :title="longDay(day)" back="/calendar"><template #top><button v-if="day >= today" type="button" class="btn main icon" aria-label="Add a post" @click="addTo(day)"><Icon name="plus" :size="22" /></button></template>
		<div role="group" aria-label="Day" class="strip" @pointerdown="x = $event.clientX" @pointerup="swipe"><button v-for="(d, i) in week" :key="d" type="button" :aria-label="longDay(d)" :aria-pressed="d === day" @click="open(d)">{{ DAYS[i].slice(0, 3) }}<b>{{ +d.slice(8) }}</b><span><i v-for="n in netsOn(d)" :key="n" :style="{ background: DOT[n] }" /></span></button></div>
		<a v-for="p in rows" :key="p.id" :href="`/results/post?id=${p.id}&day=${day}`" class="card post"><Design :d="p.design" square style="width: 104px; flex: none; border-radius: 10px" /><span class="grow text"><b>{{ p.title }}</b><span class="soft">{{ clockTime(p.time) }}</span><span v-if="p.stats" class="soft">{{ num(stat(p, 0)) }} views, {{ num(stat(p, 5)) }} interactions</span><span class="last"><Status :post="p" /><span class="nets"><Net v-for="n in p.nets" :key="n" :n="n" /></span></span></span></a>
		<div v-if="!rows.length" style="text-align: center"><p class="soft" style="margin: 34px 0 18px">No posts on this day</p><button v-if="day >= today" type="button" class="btn main" @click="addTo(day)"><Icon name="plus" />Add a post</button></div>
	</Phone>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { DOT, monday, page } from '../calendar'
import { addTo } from '../drafts'
import { num, stat } from '../insights'
import { router } from '../router'
import { DAYS, NETS, addDays, clockTime, longDay, posts, today } from '../store'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import Status from '../parts/Status.vue'
const route = useRoute()
const day = computed(() => (/^\d{4}-\d\d-\d\d$/.test(route.query.d ?? '') ? route.query.d : today.value))
const week = computed(() => Array.from({ length: 7 }, (_, i) => addDays(monday(day.value), i)))
const on = (d) => posts.value.filter((p) => p.day === d)
const netsOn = (d) => NETS.filter((n) => on(d).some((p) => p.nets.includes(n)))
const rows = computed(() => on(day.value))
const open = (d) => { page.day = d; router.replace(`/calendar/day?d=${d}`) }
const x = ref(0)
const swipe = (e) => { if (Math.abs(e.clientX - x.value) > 50) open(addDays(day.value, e.clientX < x.value ? 7 : -7)) }
</script>

<style scoped>
.strip { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; margin-bottom: 18px; touch-action: pan-y; } .strip button { min-width: 0; height: 74px; padding: 6px 0 0; border: 1px solid #E3E4E9; border-radius: 12px; background: #fff; color: #5A5E69; font-size: 13px; font-weight: 500; line-height: 1.35; cursor: pointer; } .strip b { display: block; margin-bottom: 5px; font-size: 18px; font-weight: 600; color: #101114; } .strip span { display: flex; justify-content: center; gap: 3px; } .strip i { width: 7px; height: 7px; border-radius: 9px; } .strip [aria-pressed="true"] { border-color: #2152F3; box-shadow: inset 0 0 0 1px #2152F3; color: #1B43C9; } .strip [aria-pressed="true"] b { color: #1B43C9; }
.post { display: flex; gap: 14px; padding: 10px; margin-bottom: 12px; } .text { min-height: 104px; display: flex; flex-direction: column; line-height: 1.4; } .text b { font-weight: 600; } .text .soft { font-size: 14px; } .last { margin-top: auto; padding-top: 8px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; }
</style>
