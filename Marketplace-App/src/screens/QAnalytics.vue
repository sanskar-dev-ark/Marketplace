<template>
	<Phone title="Insights"><template #top><span class="soft" style="font-size: 15px">Last 30 days</span></template>
		<Measures v-model="s.measure" :list="[5, 0, 1, 2].map((i) => all[i])" look="tiles" />
		<div role="group" aria-label="Network" class="nf"><button v-for="n in ['all', 'fb', 'ig', 'li']" :key="n" type="button" :aria-pressed="s.net === n" @click="s.net = n"><Net v-if="n !== 'all'" :n="n" :size="24" /><template v-else>All</template></button></div>
		<div class="head"><h2>{{ NAMES[s.measure] }}, day by day</h2></div>
		<div class="card" style="padding: 20px 14px 8px"><Chart :values="line(s.measure, s.net)" :name="NAMES[s.measure]" :posts="withNumbers" :height="140" small /></div>
		<div class="head"><h2>Posts</h2></div>
		<div class="card" style="padding: 0 14px"><a v-for="(p, i) in rows" :key="p.id" :href="`/results/post?id=${p.id}`" :style="{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderTop: i ? '1px solid #E3E4E9' : 0 }"><Design :d="p.design" square style="width: 48px; flex: none; border-radius: 8px" /><span class="grow" style="font-weight: 500; line-height: 1.35">{{ p.title }}<span class="soft" style="display: block; font-size: 14px; font-weight: 400">{{ shortDay(p.day) }}</span></span><b v-if="p.stats" style="font-weight: 600"><Num :v="num(stat(p, s.measure, s.net))" /></b><Status v-else :post="p" /></a><p v-if="!rows.length" class="none">Posts show here after you publish.</p></div>
		<p class="soft" style="font-size: 14px; margin: 14px 0 0">{{ NOTE }}</p>
	</Phone>
</template>

<script setup>
import { computed } from 'vue'
import { NAMES, NOTE, inWindow, line, num, s, stat, totals, withNumbers } from '../insights'
import { shortDay } from '../store'
import Chart from '../parts/Chart.vue'
import Design from '../parts/Design.vue'
import Measures from '../parts/Measures.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import Status from '../parts/Status.vue'
const all = computed(() => totals(s.net))
const rows = computed(() => inWindow.value.filter((p) => s.net === 'all' || p.nets.includes(s.net)).toReversed())
</script>

<style scoped>
.nf { display: flex; gap: 8px; margin-top: 14px; } .nf button { min-width: 52px; height: 44px; padding: 0 12px; border: 1px solid #E3E4E9; border-radius: 12px; background: #fff; color: #101114; font-size: 15px; font-weight: 500; display: flex; align-items: center; justify-content: center; cursor: pointer; } .nf [aria-pressed="true"] { box-shadow: inset 0 0 0 2px #2152F3; }
</style>
