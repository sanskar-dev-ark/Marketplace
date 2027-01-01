<template>
	<Web :title="done ? 'Post insights' : 'Post'" back="/results"><template v-if="p" #top><Status :post="p" /><span class="end" style="display: flex; gap: 8px"><button v-if="p.status === 'err'" data-create type="button" class="btn" @click="retry(p)">Try again</button><button v-if="canEdit(p)" type="button" class="btn dark" @click="editPost(p)">Edit post</button><button v-else data-create type="button" class="btn dark" @click="again(p)">Post again</button></span></template>
		<main v-if="p" class="wide" style="flex-flow: row wrap; align-items: flex-start">
			<aside class="card" style="flex: 0 1 320px; min-width: 260px; padding: 16px"><Player v-if="p.video" :key="p.id" :d="p.design" :video="p.video" style="max-height: 60vh; border-radius: 12px" /><Design v-else :d="p.design" fit style="width: 100%; border-radius: 12px" /><div style="margin-top: 14px; font-size: 18px; font-weight: 600">{{ p.title }}</div><div class="soft">{{ whenOf(p) }}</div><p style="margin: 12px 0 0; font-size: 15px; white-space: pre-line; overflow-wrap: anywhere">{{ p.caption }}</p></aside>
			<div style="flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
				<div v-if="p.stats" class="card sums"><div v-for="i in [5, 0, 1, 2, 3]" :key="i"><b><Num :v="num(stat(p, i))" /></b><span class="soft">{{ NAMES[i] }}</span></div></div>
				<section class="card" style="padding: 14px 20px 16px">
					<div class="head"><h2>By network</h2></div>
					<div style="overflow-x: auto"><table><thead><tr><th scope="col">Network</th><th v-for="i in [0, 1, 2, 3, 4]" :key="i" scope="col">{{ NAMES[i] }}</th><th /></tr></thead><tbody><tr v-for="n in p.nets" :key="n"><th scope="row"><span><Net :n="n" :size="24" />{{ NETWORK[n] }}</span></th><template v-if="p.stats?.[n]"><td v-for="i in [0, 1, 2, 3, 4]" :key="i"><span v-if="i === 4 && n !== 'ig'" class="soft">Not available</span><Num v-else :v="num(stat(p, i, n))" /></td></template><td v-else colspan="5" :class="p.results?.[n]?.status === 'failed' ? 'bad' : 'soft'">{{ p.results?.[n]?.status === 'failed' ? p.results[n].message || 'Failed' : done ? 'Numbers are not collected yet' : STATUS[statusOf(p)] }}</td><td><a v-if="p.results?.[n]?.url" :href="p.results[n].url" target="_blank" rel="noopener noreferrer" class="blue">Open</a></td></tr></tbody></table></div>
					<SampleNote v-if="p.stats" style="margin-top: 12px">{{ NOTE }}</SampleNote>
				</section>
				<section v-if="said.length" class="card" style="padding: 14px 20px 8px"><div class="head"><h2>Comments</h2><a href="/comments" class="blue">Open inbox</a></div><a v-for="c in said" :key="c.id" :href="`/comments?id=${c.id}`" class="said"><span class="ring" style="width: 36px; height: 36px">{{ c.who[0] }}</span><span class="grow"><b>{{ c.who }}</b> <span class="soft" style="font-size: 13px">{{ ago(c.at) }}</span><span style="display: block; font-size: 15px">{{ c.text }}</span></span><Net :n="c.net" :size="18" /></a></section>
			</div>
		</main>
		<p v-else class="none">This post is not here any more. <a href="/calendar" class="blue">Open the calendar</a></p>
	</Web>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { again, editPost, retry } from '../actions'
import { NAMES, NOTE, num, stat } from '../insights'
import { NETWORK, STATUS, ago, canEdit, comments, postById, statusOf, whenOf } from '../store'
import Design from '../parts/Design.vue'
import Net from '../parts/Net.vue'
import Player from '../parts/Player.vue'
import Status from '../parts/Status.vue'
import Web from '../parts/Web.vue'
const route = useRoute()
const p = computed(() => postById(route.query.id))
const done = computed(() => p.value && statusOf(p.value) === 'done')
const said = computed(() => comments.value.filter((c) => c.post === p.value?.id && c.state !== 'hid'))
</script>

<style scoped>
.sums { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 14px 0; padding: 16px 20px; } .sums b { display: block; font-size: 30px; line-height: 1.2; letter-spacing: -.03em; } b { font-weight: 600; } .said { display: flex; gap: 12px; padding: 12px 0; border-top: 1px solid #E3E4E9; }
table { width: 100%; min-width: 600px; border-collapse: collapse; font-variant-numeric: tabular-nums; } th, td { padding: 13px 14px; border-bottom: 1px solid #E3E4E9; text-align: right; font-weight: 400; } thead th { font-weight: 500; color: #5A5E69; } th:first-child { padding-left: 0; text-align: left; font-weight: 500; } th span { display: flex; align-items: center; gap: 10px; } td:last-child { padding-right: 0; }
</style>
