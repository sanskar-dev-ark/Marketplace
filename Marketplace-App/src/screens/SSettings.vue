<template>
	<Web title="Settings"><main class="wide" style="max-width: 1000px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr)); align-items: start">
		<section class="card stack"><h2>Company</h2><div style="display: flex; align-items: center; gap: 14px"><BrandMark :brand="{ name: adm.company.name, logo: adm.company.logo, c: ['#0B3B38'], f: 'modern' }" :size="56" /><label class="btn"><Icon name="upload" :size="16" />{{ adm.company.logo ? 'Replace logo' : 'Upload logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Replace logo" @change="logo"></label><button v-if="adm.company.logo" type="button" class="btn quiet" @click="adm.company.logo = ''">Remove</button></div>
			<div><label class="label" for="cn">Company name</label><input id="cn" class="field" maxlength="30" :value="adm.company.name" @change="name($event.target)"></div><div><label class="label" for="tz">Time zone</label><select id="tz" class="field" :value="adm.company.zone" @change="adm.company.zone = $event.target.value; log('changed the time zone'); say('Saved')"><option value="Asia/Kolkata">India (IST)</option><option value="Europe/London">United Kingdom (GMT)</option><option value="Asia/Dubai">United Arab Emirates (GST)</option></select></div></section>
		<section class="card"><div class="head"><h2>Admins</h2><button type="button" class="btn" @click="box = true"><Icon name="plus" :size="16" />Add admin</button></div><div v-for="p in adm.admins" :key="p.id" class="row"><span class="ring" style="width: 34px; height: 34px; font-size: 13px">{{ initials(p.n) }}</span><div class="grow"><div style="font-weight: 500">{{ p.me ? 'You' : p.n }}</div><div class="soft" style="overflow-wrap: anywhere">{{ p.e }}</div></div><span v-if="p.w" class="tag"><Icon name="clock" :size="13" bold />Invited</span><button v-if="!p.me" type="button" class="btn quiet" @click="change('admins', `${p.n} is removed`, `removed the admin ${p.n}`, () => { adm.admins = adm.admins.filter((x) => x.id !== p.id) })">Remove</button></div></section>
		<section class="card stack"><h2>AI limits</h2><div><div style="margin-bottom: 8px"><b style="font-size: 20px; font-weight: 600"><Num :v="month.ai" /></b> of {{ month.lim }} used this month</div><Bar :p="Math.round((month.ai / Math.max(1, month.lim)) * 100)" /></div><div><label class="label" for="dl">Limit for each new user</label><input id="dl" type="number" min="0" max="100000" class="field" :value="adm.company.limit" @change="adm.company.limit = Math.max(0, Math.min(100000, Math.round(+$event.target.value) || 0)); log(`set the limit for new users to ${adm.company.limit}`); say('Saved')"></div></section>
		<section class="card"><h2 style="margin-bottom: 8px">Recent admin activity</h2><div v-for="(x, i) in adm.log.slice(0, 8)" :key="i" class="row"><span class="grow">{{ x.t }}</span><span class="soft">{{ ago(x.at) }}</span></div></section></main>
		<Box v-if="box" title="Add admin" @close="box = false"><form class="stack" style="gap: 14px" @submit.prevent="add"><div><label class="label" for="an">Name</label><input id="an" v-model="who.n" class="field" maxlength="40"></div><div><label class="label" for="ae">Email</label><input id="ae" v-model="who.e" class="field" type="email" maxlength="80"></div><p class="soft" style="margin: 0">Trial: no email is sent yet.</p><button class="btn main">Add admin</button></form></Box>
	</Web>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { oops, say } from '../actions'
import { adm, change, log, month } from '../admin'
import { readLogo } from '../images'
import { ago, initials, newId } from '../store'
import Bar from '../parts/Bar.vue'
import Box from '../parts/Box.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Num from '../parts/Num.vue'
import Web from '../parts/Web.vue'
const box = ref(false), who = reactive({ n: '', e: '' })
async function logo(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { adm.company.logo = await readLogo(file); log('changed the company logo'); say('Logo saved') } catch (error) { oops(error) } }
function name(el) { const n = el.value.trim(); if (!n) { el.value = adm.company.name; return } adm.company.name = n; log(`renamed the company to ${n}`); say('Saved') }
function add() {
	const n = who.n.trim(), e = who.e.trim()
	if (!n || !/^\S+@\S+\.\S+$/.test(e)) return say('Add a name and an email.', null, true)
	if (adm.admins.some((x) => x.e === e)) return say('This person is already an admin.', null, true)
	change('admins', `${n} is added`, `added the admin ${n}`, () => adm.admins.push({ id: newId(), n, e, w: true }))
	Object.assign(who, { n: '', e: '' })
	box.value = false
}
</script>

<style scoped>.card { padding: 18px 20px; } .row { display: flex; align-items: center; gap: 12px; min-height: 58px; border-top: 1px solid #E3E4E9; }</style>
