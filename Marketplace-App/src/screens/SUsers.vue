<template>
	<Web title="Users"><template #top><div class="end" style="display: flex; gap: 10px"><button type="button" class="btn" @click="open('list')"><Icon name="upload" :size="16" />Import a list</button><button type="button" class="btn main" @click="open('one')"><Icon name="plus" :size="16" />Add user</button></div></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><main style="flex: 1 1 560px; min-width: 0; padding: 20px clamp(16px, 2.5vw, 28px) 40px; box-sizing: border-box"><SampleNote what="users" style="margin-bottom: 16px" /><div style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px"><input v-model="q" type="search" class="field" aria-label="Search users" placeholder="Search users" style="width: 260px"><Seg v-model="f" label="Status" :options="[['all', 'All'], ['Active', 'Active'], ['Invited', 'Invited'], ['Blocked', 'Blocked']]" /></div>
			<div class="card" style="overflow-x: auto"><table><thead><tr><th scope="col">Business</th><th scope="col">Accounts</th><th scope="col" style="text-align: right">Posts</th><th scope="col">Plan</th><th scope="col">Came from</th><th scope="col">Status</th></tr></thead><tbody><tr v-for="x in rows" :key="x.id" :class="{ on: x.id === sel }" @click="sel = x.id"><th scope="row"><button type="button" :aria-pressed="x.id === sel"><BrandMark :brand="markOf(x)" :size="34" /><span><b>{{ x.n }}</b><span class="soft" style="display: block">{{ x.person }}</span></span></button></th><td><span class="nets"><Net v-for="n in x.nets" :key="n" :n="n" /></span><span v-if="!x.nets.length" class="soft">None yet</span></td><td style="text-align: right">{{ x.posts }}{{ limitOf(x, 'posts') == null ? '' : ` of ${limitOf(x, 'posts')}` }}</td><td>{{ planOf(x).n }}</td><td>{{ appOf(x.app)?.n ?? 'Direct' }}</td><td><span class="tag" :class="{ done: x.st === 'Active', err: x.st === 'Blocked' }"><Icon :name="{ Active: 'check', Invited: 'clock', Blocked: 'lock' }[x.st]" :size="13" bold />{{ x.st }}</span></td></tr></tbody></table><p v-if="!rows.length" class="none">No users match.</p></div></main>
			<aside v-if="u" :key="u.id" aria-label="User details"><button type="button" class="btn quiet icon shut" aria-label="Close details" @click="sel = ''"><Icon name="close" /></button><UserCard :u="u" @close="sel = ''" /></aside></div>
		<AddUsers v-if="how" :start="how" @close="(id) => { how = ''; if (id) sel = id }" />
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { markOf, users } from '../admin'
import { appOf } from '../apps'
import { limitOf, planOf } from '../plans'
import AddUsers from '../parts/AddUsers.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import SampleNote from '../parts/SampleNote.vue'
import Seg from '../parts/Seg.vue'
import UserCard from '../parts/UserCard.vue'
import Web from '../parts/Web.vue'
const query = useRoute().query
const q = ref(''), f = ref('all'), sel = ref(query.id ?? (query.add ? '' : 'me')), how = ref(query.add ? 'one' : '')
const rows = computed(() => users.value.filter((x) => (f.value === 'all' || x.st === f.value) && `${x.n} ${x.person}`.toLowerCase().includes(q.value.trim().toLowerCase())))
const u = computed(() => users.value.find((x) => x.id === sel.value))
const open = (k) => { how.value = k }
</script>

<style scoped>
table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 14px; } th, td { padding: 11px 12px; border-bottom: 1px solid #E3E4E9; text-align: left; font-weight: 400; } thead th { font-weight: 500; color: #5A5E69; } tbody tr { cursor: pointer; } tr.on { background: #F3F6FF; } tbody tr:last-child > * { border-bottom: 0; } th button { display: flex; align-items: center; gap: 11px; padding: 0; border: 0; background: none; color: inherit; font-size: 14px; line-height: 1.4; text-align: left; cursor: pointer; } b { font-weight: 500; }
aside { position: relative; flex: 0 1 370px; min-width: 280px; box-sizing: border-box; background: #fff; border-left: 1px solid #E3E4E9; padding: 20px; display: flex; flex-direction: column; gap: 18px; } .shut { position: absolute; right: 8px; top: 8px; z-index: 1; } aside :deep(.lead) { padding-right: 34px; }
</style>
