<template>
	<Web title="Users"><template #top><div class="end" style="display: flex; gap: 10px"><button type="button" class="btn" @click="open('list')"><Icon name="upload" :size="16" />Import a list</button><button type="button" class="btn main" @click="open('one')"><Icon name="plus" :size="16" />Add user</button></div></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><main style="flex: 1 1 560px; min-width: 0; padding: 20px clamp(16px, 2.5vw, 28px) 40px; box-sizing: border-box"><div style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px"><input v-model="q" type="search" class="field" aria-label="Search users" placeholder="Search users" style="width: 260px"><Seg v-model="f" label="Status" :options="[['all', 'All'], ['Active', 'Active'], ['Invited', 'Invited'], ['Suspended', 'Suspended']]" /></div>
			<div class="card" style="overflow-x: auto"><table><thead><tr><th scope="col">Business</th><th scope="col">Accounts</th><th scope="col" style="text-align: right">Posts</th><th scope="col">AI used</th><th scope="col">Status</th></tr></thead><tbody><tr v-for="x in rows" :key="x.id" :class="{ on: x.id === sel }" @click="sel = x.id"><th scope="row"><button type="button" :aria-pressed="x.id === sel"><BrandMark :brand="markOf(x)" :size="34" /><span><b>{{ x.n }}</b><span class="soft" style="display: block">{{ x.person }}</span></span></button></th><td><span class="nets"><Net v-for="n in x.nets" :key="n" :n="n" /></span><span v-if="!x.nets.length" class="soft">None yet</span></td><td style="text-align: right">{{ x.posts }}</td><td>{{ x.ai }} of {{ x.lim }}</td><td><span class="tag" :class="{ done: x.st === 'Active', err: x.st === 'Suspended' }"><Icon :name="{ Active: 'check', Invited: 'clock', Suspended: 'close' }[x.st]" :size="13" bold />{{ x.st }}</span></td></tr></tbody></table><p v-if="!rows.length" class="none">No users match.</p></div></main>
			<aside v-if="u" :key="u.id" aria-label="User details"><div style="display: flex; align-items: flex-start; gap: 12px"><BrandMark :brand="markOf(u)" :size="44" /><div class="grow"><div style="font-size: 17px; font-weight: 600">{{ u.n }}</div><div class="soft">{{ [u.person, u.type].filter(Boolean).join(', ') }}</div></div><button type="button" class="btn quiet icon" aria-label="Close details" @click="sel = ''"><Icon name="close" /></button></div>
				<p v-if="u.st === 'Suspended'" class="soft" style="margin: 0">Sign-in is off and scheduled posts are paused.</p>
				<div v-if="u.nets.length" style="display: grid; gap: 8px"><span v-for="n in u.nets" :key="n" style="display: flex; align-items: center; gap: 10px"><Net :n="n" :size="22" />{{ NETWORK[n] }}</span></div>
				<div v-if="u.brands.length"><div class="label">Brands</div><a v-for="b in u.brands.map(brandNamed).filter(Boolean)" :key="b.id" :href="`/admin/brands?id=${b.id}`" style="display: flex; align-items: center; gap: 10px; min-height: 44px"><BrandMark :brand="b" :size="28" />{{ b.name }}</a></div>
				<div><label class="label" for="lim">AI limit each month</label><input id="lim" type="number" min="0" max="100000" step="10" class="field" :value="u.lim" @change="limit(+$event.target.value)"><Bar :p="Math.round((u.ai / Math.max(1, u.lim)) * 100)" style="margin-top: 8px" /></div>
				<div class="chips"><button v-if="u.st === 'Active'" type="button" class="btn" @click="state('Suspended', 'suspended')">Suspend</button><button v-if="u.st === 'Suspended'" type="button" class="btn" @click="state('Active', 'restored')">Restore</button><button v-if="u.id !== 'me'" type="button" class="btn" style="color: #B42318" @click="drop">{{ u.st === 'Invited' ? 'Cancel invitation' : 'Remove' }}</button></div></aside></div>
		<Box v-if="how" title="Add users" @close="how = ''"><Seg v-model="how" label="How" :options="[['one', 'One person'], ['list', 'Import a list'], ['auto', 'From your app']]" />
			<form v-if="how === 'one'" class="stack" style="gap: 14px" @submit.prevent="one"><div><label class="label" for="ub">Business name</label><input id="ub" v-model="add.n" class="field" maxlength="40"></div><div><label class="label" for="ue">Email or phone</label><input id="ue" v-model="add.e" class="field" maxlength="80"></div><div><label class="label" for="ut">Type of business</label><select id="ut" v-model="add.t" class="field"><option v-for="t in TYPES" :key="t" :value="t">{{ t[0].toUpperCase() + t.slice(1) }}</option></select></div><div v-if="add.er" role="alert" class="bad">{{ add.er }}</div><p class="soft" style="margin: 0">Trial: the user is added here, but no invitation is sent yet.</p><button class="btn main">Add user</button></form>
			<template v-else-if="how === 'list'"><label class="btn" style="min-height: 110px; flex-direction: column; border-style: dashed"><Icon name="upload" :size="26" />Choose a CSV file<span class="soft" style="font-weight: 400">Business name, email or phone</span><input type="file" accept=".csv,.txt,text/csv" aria-label="Choose a CSV file" @change="list"></label><a class="btn quiet blue" download="users.csv" href="data:text/csv,Business%20name,Email%20or%20phone%0AMaple%20Bakery,hello@maple.example%0A">Download a sample file</a></template>
			<p v-else class="soft" style="margin: 0">When your app opens Marketplace with its key, new users and their brands arrive by themselves. There is nothing to add by hand.</p></Box>
	</Web>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { say } from '../actions'
import { TYPES, adm, brandNamed, change, markOf, users } from '../admin'
import { NETWORK, newId } from '../store'
import Bar from '../parts/Bar.vue'
import Box from '../parts/Box.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Seg from '../parts/Seg.vue'
import Web from '../parts/Web.vue'
const query = useRoute().query
const q = ref(''), f = ref('all'), sel = ref(query.id ?? (query.add ? '' : 'me')), how = ref(query.add ? 'one' : '')
const add = reactive({ n: '', e: '', t: 'club', er: '' })
const rows = computed(() => users.value.filter((x) => (f.value === 'all' || x.st === f.value) && `${x.n} ${x.person}`.toLowerCase().includes(q.value.trim().toLowerCase())))
const u = computed(() => users.value.find((x) => x.id === sel.value))
const mine = () => adm.users.find((x) => x.id === sel.value)
const open = (k) => { Object.assign(add, { n: '', e: '', er: '' }); how.value = k }
const limit = (lim) => change('users', 'Limit saved', `set the AI limit of ${u.value.n} to ${lim}`, () => { mine().lim = Math.max(0, Math.min(100000, Math.round(lim) || 0)) })
const state = (st, word) => change('users', `${u.value.n} is ${word}`, `${word} ${u.value.n}`, () => { mine().st = st })
const drop = () => { const { id, n } = u.value; change('users', `${n} is removed`, `removed ${n}`, () => { adm.users = adm.users.filter((x) => x.id !== id) }) }
const good = (x) => /^\S+@\S+\.\S+$/.test(x) || /^\d{7,15}$/.test(x.replace(/[\s()+-]/g, ''))
const fresh = (n, person, type = 'other') => ({ id: newId(), n: n.slice(0, 40), person: person.slice(0, 80), type, nets: [], posts: 0, ai: 0, lim: adm.company.limit, st: 'Invited', brands: [] })
function one() {
	const n = add.n.trim(), e = add.e.trim()
	add.er = !n ? 'Add the business name' : !good(e) ? 'Enter an email or phone number' : adm.users.some((x) => x.person === e) ? 'This person is already added' : ''
	if (add.er) return
	const x = fresh(n, e, add.t)
	change('users', `${n} is added`, `invited ${n}`, () => adm.users.push(x))
	sel.value = x.id
	how.value = ''
}
async function list(event) {
	const file = event.target.files[0]
	event.target.value = ''
	if (!file) return
	if (file.size > 1_000_000) return say('Please choose a file smaller than 1 MB.', null, true)
	const cells = (line) => (line.match(/("([^"]|"")*"|[^,;\t]*)([,;\t]|$)/g) ?? []).map((c) => c.replace(/[,;\t]$/, '').trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim())
	const found = (await file.text()).split(/\r?\n/).map(cells).filter(([n, e]) => n && e && good(e) && !adm.users.some((x) => x.person === e)).slice(0, 1000)
	if (!found.length) return say('No new users were found. Each line needs a business name and an email or phone.', null, true)
	change('users', `${found.length} user${found.length === 1 ? ' is' : 's are'} added`, `imported ${found.length} users`, () => adm.users.push(...found.map(([n, e]) => fresh(n, e))))
	how.value = ''
}
</script>

<style scoped>
table { width: 100%; min-width: 620px; border-collapse: collapse; font-size: 14px; } th, td { padding: 11px 12px; border-bottom: 1px solid #E3E4E9; text-align: left; font-weight: 400; } thead th { font-weight: 500; color: #5A5E69; } tbody tr { cursor: pointer; } tr.on { background: #F3F6FF; } tbody tr:last-child > * { border-bottom: 0; } th button { display: flex; align-items: center; gap: 11px; padding: 0; border: 0; background: none; color: inherit; font-size: 14px; line-height: 1.4; text-align: left; cursor: pointer; } b { font-weight: 500; }
aside { flex: 0 1 320px; min-width: 280px; box-sizing: border-box; background: #fff; border-left: 1px solid #E3E4E9; padding: 20px; display: flex; flex-direction: column; gap: 18px; }
</style>
