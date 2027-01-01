<template>
	<div class="all">
		<section class="card stack"><h2>Company</h2><div style="display: flex; align-items: center; gap: 14px"><BrandMark :brand="{ name: adm.company.name, logo: adm.company.logo, c: ['#0B3B38'], f: 'modern' }" :size="56" /><label class="btn"><Icon name="upload" :size="16" />{{ adm.company.logo ? 'Replace logo' : 'Upload logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Replace logo" @change="logo"></label><button v-if="adm.company.logo" type="button" class="btn quiet" @click="adm.company.logo = ''">Remove</button></div>
			<div><label class="label" for="cn">Company name</label><input id="cn" class="field" maxlength="30" :value="adm.company.name" @change="name($event.target)"></div><div><label class="label" for="tz">Time zone</label><select id="tz" class="field" :value="adm.company.zone" @change="adm.company.zone = $event.target.value; log('changed the time zone'); say('Saved')"><option value="Asia/Kolkata">India (IST)</option><option value="Europe/London">United Kingdom (GMT)</option><option value="Asia/Dubai">United Arab Emirates (GST)</option></select></div></section>
		<section class="card"><div class="head"><h2>Admins</h2><button type="button" class="btn" @click="box = true"><Icon name="plus" :size="16" />Add admin</button></div><div v-for="p in adm.admins" :key="p.id" class="row"><span class="ring" style="width: 34px; height: 34px; font-size: 13px">{{ initials(p.n) }}</span><div class="grow"><div style="font-weight: 500">{{ p.me ? 'You' : p.n }}</div><div class="soft mail">{{ p.e }}</div></div><span v-if="p.w" class="tag"><Icon name="clock" :size="13" bold />Invited</span><button v-if="!p.me" type="button" class="btn quiet icon" :aria-label="`Remove ${p.n}`" title="Remove" @click="change('admins', `${p.n} is removed`, `removed the admin ${p.n}`, () => { adm.admins = adm.admins.filter((x) => x.id !== p.id) })"><Icon name="trash" :size="17" /></button></div></section>
		<section class="card stack"><h2>Limits and partner apps</h2><p class="soft" style="margin: 0">What each user may do comes from their plan. Apps such as Doctor Diary have keys and limits of their own.</p><div style="display: flex; flex-wrap: wrap; gap: 10px"><a href="/admin/plans" class="btn grow">Plans</a><a href="/admin/apps" class="btn grow">Partner apps</a></div></section>
		<section class="card"><h2 style="margin-bottom: 8px">Recent admin activity</h2><div v-for="(x, i) in adm.log.slice(0, 8)" :key="i" class="row"><span class="grow">{{ x.t }}</span><span class="soft">{{ ago(x.at) }}</span></div></section>
		<Box v-if="box" title="Add admin" @close="box = false"><form class="stack" style="gap: 14px" @submit.prevent="add"><div><label class="label" for="an">Name</label><input id="an" v-model="who.n" class="field" maxlength="40"></div><div><label class="label" for="ae">Email</label><input id="ae" v-model="who.e" class="field" type="email" maxlength="80"></div><SampleNote label="Trial">No email is sent yet.</SampleNote><button class="btn main">Add admin</button></form></Box>
	</div>
</template>

<script setup>
// The company's own details, and its admins: samples, kept on this device.
import { reactive, ref } from 'vue'
import { oops, say } from '../actions'
import { adm, change, log } from '../admin'
import { readLogo } from '../images'
import { ago, initials, newId } from '../store'
import Box from './Box.vue'
import BrandMark from './BrandMark.vue'
import Icon from './Icon.vue'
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

<style scoped>.all { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr)); align-items: start; gap: 20px; } .card { padding: 18px 20px; } .mail { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .row { display: flex; align-items: center; gap: 12px; min-height: 58px; border-top: 1px solid #E3E4E9; } .head { margin-top: 0 !important; }</style>
