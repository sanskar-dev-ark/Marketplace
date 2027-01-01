<template>
	<Web title="Insights"><template #top><span class="soft">{{ range }}</span><SampleNote pop class="end">{{ NOTE }}</SampleNote></template>
		<main class="wide">
			<section class="card" style="overflow: hidden">
				<Measures v-model="s.measure" :list="MAIN.map((i) => all[i])" />
				<div style="padding: 24px 22px 14px"><Chart :values="line(s.measure, s.net)" :name="NAMES[s.measure]" :posts="withNumbers" :height="200" /></div>
			</section>
			<div class="two">
				<section class="card" style="overflow: hidden">
					<div v-if="ranked.length" style="overflow-x: auto"><table><thead><tr><th scope="col"><h2>Top posts</h2></th><th v-for="i in MAIN" :key="i" scope="col" :aria-sort="s.measure === i ? 'descending' : null"><button type="button" :class="{ on: s.measure === i }" @click="s.measure = i">{{ NAMES[i] }}</button></th></tr></thead><tbody>
						<tr v-for="p in rows" :key="p.id"><th scope="row"><a :href="`/results/post?id=${p.id}`"><Design :d="p.design" square style="width: 40px; flex: none; border-radius: 8px" /><span class="name"><b>{{ p.title }}</b><small>{{ shortDay(p.day) }}</small></span></a></th><template v-if="p.stats"><td v-for="i in MAIN" :key="i" :class="{ on: s.measure === i }"><Num :v="num(stat(p, i, s.net))" /></td></template><td v-else :colspan="MAIN.length" class="soft">No numbers yet</td></tr>
					</tbody></table></div>
					<p v-else class="none">Your posts show here after you publish.</p>
					<button v-if="ranked.length > FEW" type="button" class="btn quiet all more" :aria-expanded="open" @click="open = !open">{{ open ? 'Show less' : `Show all ${ranked.length}` }}</button>
				</section>
				<section class="card" style="padding: 14px 12px 12px">
					<h2 style="margin: 0 8px 8px">Networks</h2>
					<div role="group" aria-label="Network">
						<button type="button" class="net all" :aria-pressed="s.net === 'all'" @click="s.net = 'all'"><span class="grow">All networks</span></button>
						<button v-for="x in nets" :key="x.n" type="button" class="net" :aria-pressed="s.net === x.n" @click="s.net = s.net === x.n ? 'all' : x.n"><Net :n="x.n" :size="26" /><span class="grow"><span class="sum"><b>{{ NETWORK[x.n] }}</b><span><Num :v="num(x.v)" /></span></span><span class="bar"><i v-fill="'width'" :style="{ width: x.share + '%' }" /></span></span></button>
					</div>
				</section>
			</div>
		</main>
	</Web>
</template>

<script setup>
// The last 30 days. One choice of number and one of network, and the whole page follows them.
import { computed, ref } from 'vue'
import { MAIN, NAMES, NOTE, line, num, range, ranked, s, shares, stat, totals, withNumbers } from '../insights'
import { NETWORK, shortDay } from '../store'
import Chart from '../parts/Chart.vue'
import Design from '../parts/Design.vue'
import Measures from '../parts/Measures.vue'
import Net from '../parts/Net.vue'
import Num from '../parts/Num.vue'
import SampleNote from '../parts/SampleNote.vue'
import Web from '../parts/Web.vue'
const FEW = 5
const all = computed(() => totals(s.net))
const nets = computed(() => shares(s.measure).filter((x) => x.v || x.n === s.net))
const open = ref(false)
const rows = computed(() => (open.value ? ranked.value : ranked.value.slice(0, FEW)))
</script>

<style scoped>
.two { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; } .two > :first-child { flex: 2 1 520px; min-width: 0; } .two > :last-child { flex: 1 1 270px; }
b { font-weight: 500; } small { display: block; font-weight: 400; font-size: 13px; color: #5A5E69; }
table { width: 100%; min-width: 480px; border-collapse: collapse; font-variant-numeric: tabular-nums; } th, td { padding: 9px 12px; text-align: right; color: #5A5E69; font-weight: 400; } tbody tr { border-top: 1px solid #ECEDF1; } tbody tr:hover { background: #F8FAFF; } th:first-child { width: 60%; padding-left: 20px; text-align: left; } td:last-child, th:last-child { padding-right: 20px; } td.on { color: #101114; font-weight: 600; } th a { display: flex; align-items: center; gap: 12px; color: #101114; }
th button { padding: 4px 0; border: 0; background: none; color: inherit; font: inherit; font-size: 13px; cursor: pointer; } th button.on { color: #1B43C9; font-weight: 600; } thead th { padding-top: 14px; padding-bottom: 10px; } h2 { color: #101114; } .more { min-height: 44px; border-top: 1px solid #ECEDF1; border-radius: 0; color: #1B43C9; }
.net { width: 100%; min-height: 54px; box-sizing: border-box; padding: 9px 10px; border: 0; border-radius: 12px; background: none; color: #101114; font: 400 14px/1.35 'Geist', 'Inter', system-ui, sans-serif; text-align: left; display: flex; align-items: center; gap: 12px; cursor: pointer; transition: background-color .15s; } .net:hover { background: #F5F7FC; } .net[aria-pressed="true"] { background: #EDF1FF; } .net.all { min-height: 40px; font-weight: 500; } .sum { display: flex; justify-content: space-between; } .bar { display: block; height: 6px; margin-top: 7px; border-radius: 99px; background: #E3E7F1; } .bar i { display: block; height: 100%; border-radius: 99px; background: #2152F3; }
</style>
