<template>
	<Web :title="brand.name || 'New brand'"><template #top><span class="soft">{{ longDay(today) }}</span><Bell class="end" /></template>
		<main class="wide">
			<Notices />
			<DraftStrip />
			<div class="cols">
				<section class="card" style="flex: 2 1 520px; overflow: hidden">
					<Measures v-model="m" :list="[5, 0, 2].map((i) => all[i])" />
					<div style="padding: 20px 22px 10px"><div class="head" style="margin-bottom: 20px"><h2>{{ NAMES[m] }}<span class="soft" style="font-weight: 400; font-size: 14px">, last 30 days</span></h2><a href="/results" class="blue">All insights</a></div><Chart :values="line(m)" :name="NAMES[m]" :posts="inWindow" /></div>
				</section>
				<section class="card" style="flex: 1 1 300px; padding: 14px 20px">
					<div class="head"><h2>Next up</h2><a href="/calendar" class="blue">Calendar</a></div>
					<PostRow v-for="p in nextUp.slice(0, 4)" :key="p.id" :post="p" :to="`/calendar?post=${p.id}`" class="line" />
					<div v-if="!nextUp.length" class="none"><p style="margin: 0 0 14px">Nothing is scheduled yet.</p><a href="/new" class="btn main"><Icon name="plus" :size="16" />New post</a></div>
				</section>
			</div>
			<div class="cols">
				<section class="card" style="flex: 1.3 1 440px; padding: 14px 20px">
					<div class="head"><h2>Best posts</h2><span class="soft">Last 30 days</span></div>
					<a v-for="p in best.slice(0, 4)" :key="p.id" :href="`/results/post?id=${p.id}`" class="line best"><Design :d="p.design" square style="width: 44px; flex: none; border-radius: 8px" /><span class="grow" style="font-weight: 500">{{ p.title }}<small>{{ shortDay(p.day) }}</small></span><span class="bar hidem"><i v-fill="'width'" :style="{ width: (stat(p, 5) / stat(best[0], 5)) * 100 + '%' }" /></span><span style="width: 88px; text-align: right"><b><Num :v="num(stat(p, 5))" /></b><small>interactions</small></span></a>
					<p v-if="!best.length" class="none">Your best posts show here after you publish.</p>
				</section>
				<section class="card" style="flex: 1 1 400px; padding: 14px 20px">
					<div class="head"><h2>New comments <span v-if="fresh.length" class="count">{{ fresh.length }}</span></h2><a href="/comments" class="blue">Inbox</a></div>
					<a v-for="c in fresh.slice(0, 4)" :key="c.id" :href="`/comments?id=${c.id}`" class="line" style="display: flex; align-items: center; gap: 13px"><CommentPic :c="c" :size="44" /><span class="grow"><b>{{ c.who }}</b> <span class="soft" style="font-size: 13px">{{ ago(c.at) }}</span><span style="display: block">{{ c.text }}</span></span><span class="btn hidem" style="min-height: 34px">Reply</span></a>
					<p v-if="!fresh.length" class="none">No new comments.</p>
				</section>
			</div>
		</main>
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { NAMES, best, inWindow, line, num, stat, totals } from '../insights'
import { ago, brandOf, fresh, longDay, nextUp, shortDay, today } from '../store'
import Bell from '../parts/Bell.vue'
import Chart from '../parts/Chart.vue'
import CommentPic from '../parts/CommentPic.vue'
import Design from '../parts/Design.vue'
import DraftStrip from '../parts/DraftStrip.vue'
import Icon from '../parts/Icon.vue'
import Measures from '../parts/Measures.vue'
import Notices from '../parts/Notices.vue'
import PostRow from '../parts/PostRow.vue'
import Web from '../parts/Web.vue'
const brand = computed(() => brandOf())
const m = ref(0)
const all = computed(() => totals())
</script>

<style scoped>
.cols { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; } .line { padding: 10px 0; border-top: 1px solid #E3E4E9; } .best { display: flex; align-items: center; gap: 13px; } b { font-weight: 600; } small { display: block; font-size: 13px; font-weight: 400; color: #5A5E69; }
.bar { flex: 1; height: 8px; border-radius: 99px; background: #ECEDF1; } .bar i { display: block; height: 100%; border-radius: 99px; background: #2152F3; } .count { margin-left: 4px; padding: 1px 8px; border-radius: 99px; background: #2152F3; color: #fff; font-size: 13px; }
</style>
