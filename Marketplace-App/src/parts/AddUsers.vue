<template>
	<Box title="Add users" @close="$emit('close')"><Seg v-model="how" label="How" :options="[['one', 'One person'], ['list', 'Import a list'], ['auto', 'From your app']]" />
			<form v-if="how === 'one'" class="stack" style="gap: 14px" @submit.prevent="one"><div><label class="label" for="ub">Business name</label><input id="ub" v-model="add.n" class="field" maxlength="40"></div><div><label class="label" for="ue">Email or phone</label><input id="ue" v-model="add.e" class="field" maxlength="80"></div><div><label class="label" for="ut">Type of business</label><select id="ut" v-model="add.t" class="field"><option v-for="t in TYPES" :key="t" :value="t">{{ t[0].toUpperCase() + t.slice(1) }}</option></select></div><div v-if="add.er" role="alert" class="bad">{{ add.er }}</div><p class="soft" style="margin: 0">Trial: the user is added here, but no invitation is sent yet.</p><button class="btn main">Add user</button></form>
			<template v-else-if="how === 'list'"><label class="btn" style="min-height: 110px; flex-direction: column; border-style: dashed"><Icon name="upload" :size="26" />Choose a CSV file<span class="soft" style="font-weight: 400">Business name, email or phone</span><input type="file" accept=".csv,.txt,text/csv" aria-label="Choose a CSV file" @change="list"></label><a class="btn quiet blue" download="users.csv" href="data:text/csv,Business%20name,Email%20or%20phone%0AMaple%20Bakery,hello@maple.example%0A">Download a sample file</a></template>
			<p v-else class="soft" style="margin: 0">When your app opens Marketplace with its key, new users and their brands arrive by themselves. There is nothing to add by hand.</p></Box>
</template>

<script setup>
// Adding users to the sample list: one person, or a file with many.
import { reactive, ref } from 'vue'
import { say } from '../actions'
import { TYPES, adm, change } from '../admin'
import { newId } from '../store'
import Box from './Box.vue'
import Icon from './Icon.vue'
import Seg from './Seg.vue'
const props = defineProps({ start: { type: String, default: 'one' } })
const emit = defineEmits(['close'])
const how = ref(props.start), add = reactive({ n: '', e: '', t: 'club', er: '' })
const good = (x) => /^\S+@\S+\.\S+$/.test(x) || /^\d{7,15}$/.test(x.replace(/[\s()+-]/g, ''))
const fresh = (n, person, type = 'other') => ({ id: newId(), n: n.slice(0, 40), person: person.slice(0, 80), type, nets: [], posts: 0, ai: 0, plan: adm.company.plan, own: {}, st: 'Invited', brands: [], app: '', team: 1 })
function one() {
	const n = add.n.trim(), e = add.e.trim()
	add.er = !n ? 'Add the business name' : !good(e) ? 'Enter an email or phone number' : adm.users.some((x) => x.person === e) ? 'This person is already added' : ''
	if (add.er) return
	const x = fresh(n, e, add.t)
	change('users', `${n} is added`, `invited ${n}`, () => adm.users.push(x))
	emit('close', x.id)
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
	emit('close')
}
</script>
