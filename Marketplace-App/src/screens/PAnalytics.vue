<template>
	<Web title="Insights"><template #top><span class="soft">{{ range }}</span><div class="end" style="max-width: 100%"><Seg v-model="s.net" label="Network" :options="[['all', 'All networks'], ['fb', 'Facebook'], ['ig', 'Instagram'], ['li', 'LinkedIn']]" /></div></template>
		<main class="wide">
			<section class="card" style="overflow: hidden">
				<Measures v-model="s.measure" :list="[5, 0, 1, 2, 3].map((i) => all[i])" />
				<div style="padding: 18px 22px 16px">
					<div class="head" style="flex-wrap: wrap; margin-bottom: 22px"><h2>{{ NAMES[s.measure] }}<span class="soft" style="font-weight: 400; font-size: 14px">, with the change from the 30 days before</span></h2><Seg v-model="s.by" label="Show" :options="[['day', 'By day'], ['post', 'By post']]" /></div>
					<Chart v-if="s.by === 'day'" :values="line(s.measure, s.net)" :name="NAMES[s.measure]" :posts="withNumbers" :height="220" />
					<div v-else-if="withNumbers.length" class="posts"><a v-for="p in withNumbers" :key="p.id" :href="`/results/post?id=${p.id}`" :aria-label="`${p.title}: ${num(stat(p, s.measure, s.net))}`"><span class="col"><b><Num :v="num(stat(p, s.measure, s.net))" /></b><i :key="s.measure + s.net" v-fill="'height'" :style="{ height: (stat(p, s.measure, s.net) / most) * 160 + 'px' }" /></span><Design :d="p.design" square style="width: 40px; border-radius: 7px" /><span class="soft">{{ shortDay(p.day) }}</span></a></div>
					<p v-else class="none">No posts with numbers in these 30 days.</p>
				</div>
			</section>
			<div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start">
				<section class="card" style="flex: 2 1 560px; overflow: hidden">
					<div class="head" style="padding: 14px 20px 6px"><h2>Posts</h2><span class="soft">{{ inWindow.length }}</span></div>
					<div style="overflow-x: auto"><table><thead><tr><th scope="col">Post</th><th v-for="i in [5, 0, 1, 2, 3]" :key="i" scope="col"><button type="button" :aria-sort="sort === i ? 'descending' : null" :class="{ on: sort === i }" @click="sort = i">{{ NAMES[i] }}</button></th></tr></thead><tbody>
						<tr v-for="p in rows" :key="p.id"><th scope="row"><a :href="`/results/post?id=${p.id}`"><Design :d="p.design" square style="width: 40px; flex: none; border-radius: 7px" /><span>{{ p.title }}<small>{{ shortDay(p.day) }}</small></span></a></th><template v-if="p.stats"><td v-for="i in [5, 0, 1, 2, 3]" :key="i" :style="{ fontWeight: i === 5 ? 600 : 400 }"><Num :v="num(stat(p, i, s.net))" /></td></template><td v-else colspan="5" class="soft">Numbers are not collected yet</td></tr>
					</tbody></table></div>
					<p v-if="!rows.length" class="none">Posts show here after you publish.</p>
				</section>
				<section class="card" style="flex: 1 1 290px; padding: 18px 20px">
					<h2 style="margin-bottom: 8px">Interactions by network</h2>
					<div v-for="x in byNetwork" :key="x.n" style="padding: 9px 0"><div style="display: flex; align-items: center; gap: 10px"><Net :n="x.n" :size="22" /><span class="grow" style="font-weight: 500">{{ NETWORK[x.n] }}</span><template v-if="x.v"><b><Num :v="num(x.v)" /></b><span class="soft" style="width: 36px; text-align: right"><Num :v="Math.round(x.share) + '%'" /></span></template><span v-else class="soft">No numbers yet</span></div><div v-if="x.v" class="track"><i v-fill="'width'" :style="{ width: x.share + '%' }" /></div></div>
					<p class="soft" style="margin: 12px 0 0; padding-top: 14px; border-top: 1px solid #E3E4E9; font-size: 13px">{{ NOTE }}</p>
				</section>
			</div>
		</main>
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { NAMES, NOTE, byNetwork, inWindow, line, num, range, s, stat, totals, withNumbers } from '../insights'
import { NETWORK, shortDay } from '../store'
import Chart from '../parts/Chart.vue'
import Design from '../parts/Design.vue'
import Measures from '../parts/Measures.vue'
import Net from '../parts/Net.vue'
import Seg from '../parts/Seg.vue'
import Web from '../parts/Web.vue'
const all = computed(() => totals(s.net))
const most = computed(() => Math.max(1, ...withNumbers.value.map((p) => stat(p, s.measure, s.net))))
const sort = ref(-1)
const rows = computed(() => { const list = inWindow.value.filter((p) => s.net === 'all' || p.nets.includes(s.net)).toReversed(); return sort.value < 0 ? list : list.sort((a, b) => stat(b, sort.value, s.net) - stat(a, sort.value, s.net)) })
</script>

<style scoped>
b { font-weight: 600; } small { display: block; font-weight: 400; font-size: 13px; color: #5A5E69; } .track { height: 8px; margin-top: 8px; border-radius: 99px; background: #ECEDF1; } .track i { display: block; height: 100%; border-radius: 99px; background: #2152F3; }
table { width: 100%; min-width: 620px; border-collapse: collapse; font-variant-numeric: tabular-nums; } th, td { padding: 9px 12px; border-top: 1px solid #E3E4E9; text-align: right; } thead th { font-weight: 500; color: #5A5E69; } th:first-child { text-align: left; padding-left: 20px; font-weight: 500; } td:last-child, th:last-child { padding-right: 20px; } th a { display: flex; align-items: center; gap: 12px; } th button { padding: 0; border: 0; background: none; color: inherit; font-size: inherit; font-weight: inherit; cursor: pointer; } th button.on { color: #1B43C9; }
.posts { display: flex; gap: 12px; overflow-x: auto; } .posts a { flex: 1; min-width: 56px; display: flex; flex-direction: column; align-items: center; gap: 7px; font-size: 13px; } .col { height: 190px; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 5px; } .col i { width: 34px; border-radius: 6px 6px 0 0; background: #2152F3; }
</style>
