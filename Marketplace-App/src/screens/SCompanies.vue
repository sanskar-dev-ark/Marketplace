<template>
	<Web title="Companies"><template #top><button type="button" class="btn main end" @click="box = true"><Icon name="plus" :size="16" />Add company</button></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><main style="flex: 1 1 520px; min-width: 0; padding: 20px clamp(16px, 2.5vw, 28px) 40px; box-sizing: border-box"><div class="card" style="overflow-x: auto"><table><thead><tr><th scope="col">Company</th><th scope="col">Users</th><th scope="col">AI limit used</th></tr></thead><tbody><tr v-for="x in adm.companies" :key="x.id" :class="{ on: x.id === sel }" @click="sel = x.id; made = false"><th scope="row"><button type="button" :aria-pressed="x.id === sel"><BrandMark :brand="mark(x)" :size="34" /><b>{{ x.n }}</b></button></th><td><Num :v="x.users" /></td><td style="min-width: 160px"><div style="display: flex; align-items: center; gap: 10px"><Bar :p="part(x)" style="flex: 1" /><span style="width: 42px; text-align: right"><Num :v="part(x) + '%'" /></span></div></td></tr></tbody></table></div><p class="soft">Sample companies, kept in this browser. On the server, companies and their real keys are made with the server's own command.</p></main>
			<aside v-if="c" :key="c.id" aria-label="Company details"><div style="display: flex; align-items: center; gap: 12px"><BrandMark :brand="mark(c)" :size="44" /><div><div style="font-size: 17px; font-weight: 600">{{ c.n }}</div><div class="soft">{{ c.users }} users</div></div></div>
				<div><div class="label">API key</div><div style="display: flex; align-items: center; gap: 10px"><Icon name="lock" :size="17" /><span class="grow">Ends in {{ c.key }}</span><button type="button" class="btn" @click="key">Issue new key</button></div><div v-if="made" role="status" class="soft" style="margin-top: 8px">Sample key replaced. It does not open the real server.</div></div>
				<div><label class="label" for="tm">Text model</label><select id="tm" class="field" :value="c.tm" @change="set({ tm: $event.target.value })"><option>gpt-6.2-sol</option></select></div><div><label class="label" for="im">Picture model</label><select id="im" class="field" :value="c.im" @change="set({ im: $event.target.value })"><option>gpt-image-2.6-flare</option><option>gpt-image-2.6-sunburst</option></select></div>
				<div><label class="label" for="cl">AI limit each month</label><input id="cl" type="number" min="0" max="10000000" class="field" :value="c.lim" @change="set({ lim: Math.max(0, Math.min(1e7, Math.round(+$event.target.value) || 0)) })"></div></aside></div>
		<Box v-if="box" title="Add company" @close="box = false"><form class="stack" style="gap: 14px" @submit.prevent="add"><div><label class="label" for="cn">Company name</label><input id="cn" v-model="name" class="field" maxlength="30"></div><button class="btn main" :disabled="!name.trim()">Add company</button></form></Box>
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { adm, change } from '../admin'
import { newId } from '../store'
import Bar from '../parts/Bar.vue'
import Box from '../parts/Box.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Num from '../parts/Num.vue'
import Web from '../parts/Web.vue'
const sel = ref('north'), made = ref(false), box = ref(false), name = ref('')
const c = computed(() => adm.companies.find((x) => x.id === sel.value))
const mark = (x) => ({ name: x.n, c: [x.color], f: 'modern' })
const part = (x) => Math.round((x.used / Math.max(1, x.lim)) * 100)
const set = (o) => change('companies', 'Saved', '', () => Object.assign(c.value, o))
const four = () => Math.random().toString(16).slice(2, 6).padEnd(4, '0')
const key = () => { c.value.key = four(); made.value = true }
function add() { const x = { id: newId(), n: name.value.trim(), color: '#5A1FD1', users: 0, used: 0, lim: 1000, key: four(), tm: 'gpt-6.2-sol', im: 'gpt-image-2.6-flare' }; change('companies', `${x.n} is added`, '', () => adm.companies.push(x)); sel.value = x.id; name.value = ''; box.value = false }
</script>

<style scoped>table { width: 100%; min-width: 480px; border-collapse: collapse; font-size: 14px; } th, td { padding: 11px 12px; border-bottom: 1px solid #E3E4E9; text-align: left; font-weight: 400; } thead th { font-weight: 500; color: #5A5E69; } tbody tr { cursor: pointer; } tr.on { background: #F3F6FF; } tbody tr:last-child > * { border-bottom: 0; } th button { display: flex; align-items: center; gap: 11px; padding: 0; border: 0; background: none; color: inherit; font-size: 14px; cursor: pointer; } b { font-weight: 500; } aside { flex: 0 1 340px; min-width: 280px; box-sizing: border-box; background: #fff; border-left: 1px solid #E3E4E9; padding: 20px; display: flex; flex-direction: column; gap: 18px; }</style>
