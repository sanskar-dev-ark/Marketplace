<template>
	<Web title="Overview"><template #top><span class="soft">{{ monthOf(today) }} {{ today.slice(0, 4) }}</span><a href="/admin/users?add=1" class="btn main end"><Icon name="plus" :size="16" />Add users</a></template>
		<main class="wide"><div style="display: flex; flex-wrap: wrap; gap: 14px"><div v-for="[n, v] in figures" :key="n" class="card" style="flex: 1 1 190px; padding: 16px 18px"><div class="soft">{{ n }}</div><div class="big"><Num :v="v" /></div><Bar v-if="n === 'AI limit used'" :p="used" style="margin-top: 6px" /></div></div>
			<div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 20px"><section class="card" style="flex: 1.3 1 440px; padding: 14px 20px 8px"><div class="head" style="margin-bottom: 8px"><h2>Posts by user</h2><a href="/admin/users" class="blue">All users</a></div><a v-for="u in rows" :key="u.id" :href="`/admin/users?id=${u.id}`" class="row"><BrandMark :brand="markOf(u)" /><span style="width: 140px; font-weight: 500">{{ u.n }}</span><span class="track"><i v-fill="'width'" :style="{ width: (u.posts / Math.max(1, rows[0].posts)) * 100 + '%' }" /></span><b style="width: 28px; text-align: right"><Num :v="u.posts" /></b></a></section>
				<div style="flex: 1 1 340px; min-width: 0; display: flex; flex-direction: column; gap: 20px"><section class="card" style="padding: 14px 20px 8px"><h2 style="margin-bottom: 8px">Needs your help</h2><div v-for="x in help" :key="x.u.id" class="row"><BrandMark :brand="markOf(x.u)" /><div class="grow"><div style="font-weight: 500">{{ x.u.n }}</div><div class="soft">{{ x.note }}</div></div><a :href="`/admin/users?id=${x.u.id}`" class="btn">{{ x.go }}</a></div><p v-if="!help.length" class="none">Everyone is fine.</p></section>
					<section class="card" style="padding: 14px 20px 18px"><div class="head" style="margin-bottom: 8px"><h2>Most used templates</h2><a href="/admin/templates" class="blue">All templates</a></div><div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px"><a v-for="t in best" :key="t.id" :href="`/admin/templates/new?id=${t.id}`"><Design :d="designOf(t)" :brand="house" square style="width: 100%; border-radius: 10px" /><div class="soft" style="margin-top: 6px">{{ t.posts }} posts</div></a></div></section></div></div>
			<p class="soft" style="margin: 0">Users, limits and companies are samples until sign-in is connected.</p></main>
	</Web>
</template>

<script setup>
import { computed } from 'vue'
import { adm, brandNamed, designOf, markOf, month, users } from '../admin'
import { monthOf, today } from '../store'
import Bar from '../parts/Bar.vue'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Num from '../parts/Num.vue'
import Web from '../parts/Web.vue'
const used = computed(() => Math.round((month.value.ai / Math.max(1, month.value.lim)) * 100))
const figures = computed(() => [['Active users', `${month.value.active} of ${adm.users.length}`], ['Posts this month', month.value.posts], ['Interactions', '9,418'], ['AI limit used', used.value + '%']])
const rows = computed(() => [...users.value].filter((u) => u.st !== 'Invited').sort((a, b) => b.posts - a.posts).slice(0, 6))
const help = computed(() => users.value.flatMap((u) => (u.st === 'Invited' ? [{ u, note: 'Invitation not opened yet', go: 'Open' }] : u.st === 'Active' && u.ai >= u.lim * 0.9 ? [{ u, note: 'Close to the AI limit', go: 'Raise limit' }] : [])))
const best = computed(() => [...adm.tpl].sort((a, b) => b.posts - a.posts).slice(0, 3))
const house = computed(() => brandNamed('northside') ?? brandNamed('nera'))
</script>

<style scoped>.big { font-size: 28px; line-height: 1.3; font-weight: 600; letter-spacing: -.03em; } .row { display: flex; align-items: center; gap: 12px; min-height: 56px; border-top: 1px solid #E3E4E9; } b { font-weight: 600; } .track { flex: 1; height: 8px; border-radius: 99px; background: #ECEDF1; } .track i { display: block; height: 100%; border-radius: 99px; background: #2152F3; }</style>
