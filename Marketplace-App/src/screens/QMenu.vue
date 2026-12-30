<template>
	<Phone title="Profile">
		<div style="display: flex; align-items: center; gap: 14px; padding: 8px 0 20px">
			<span class="ring" aria-hidden="true" style="width: 60px; height: 60px; background: #DADCE3; font-size: 20px">{{ initials(db.me.name) }}</span>
			<div v-if="!open" class="grow"><div style="font-size: 20px; font-weight: 600; letter-spacing: -.02em">{{ db.me.name }}</div><div class="soft" style="font-size: 15px; overflow: hidden; text-overflow: ellipsis">{{ db.me.email }}</div></div>
			<form v-else class="grow" style="display: grid; gap: 8px" @submit.prevent="save"><input v-model="name" class="field" aria-label="Your name" maxlength="40" required><input v-model="email" class="field" type="email" aria-label="Your email" maxlength="80" required></form>
			<button type="button" class="btn quiet icon" :aria-label="open ? 'Save your details' : 'Edit your details'" @click="open ? save() : (open = true)"><Icon :name="open ? 'check' : 'pen'" :size="20" /></button>
		</div>
		<div class="card" style="padding: 0 14px">
			<a v-for="x in LINKS" :key="x.to" :href="x.to" class="row"><Icon :name="x.icon" :size="22" /><span class="grow">{{ x.label }}</span><span v-if="x.note" class="soft note">{{ x.note() }}</span><Icon name="next" :size="20" class="soft" /></a>
		</div>
		<button type="button" class="btn all" style="margin-top: 28px" @click="logOut"><Icon name="out" :size="20" />Log out</button>
	</Phone>
</template>

<script setup>
import { drafts } from '../drafts'
import { ref } from 'vue'
import { logOut, say } from '../actions'
import { connected, loadOnce } from '../accounts'
import { brandOf, db, initials } from '../store'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'

loadOnce()
const open = ref(false)
const name = ref(db.me.name)
const email = ref(db.me.email)
function save() { if (!name.value.trim() || !/^\S+@\S+\.\S+$/.test(email.value)) return say('Please enter your name and a valid email.', null, true); const me = db.team.find((t) => t.me); db.me = { name: name.value.trim(), email: email.value }; if (me) Object.assign(me, { n: db.me.name, e: db.me.email }); open.value = false; say('Details saved') }
const LINKS = [{ to: '/drafts', icon: 'pen', label: 'Drafts', note: () => drafts.value.length || '' }, { to: '/brands', icon: 'brands', label: 'Brands', note: () => brandOf().name }, { to: '/team', icon: 'team', label: 'Team', note: () => db.team.length }, { to: '/accounts', icon: 'accounts', label: 'Connected accounts', note: () => connected.value.length || '' }]
</script>

<style scoped>
.row { min-height: 58px; display: flex; align-items: center; gap: 14px; font-weight: 500; } .row + .row { border-top: 1px solid #E3E4E9; } .note { font-weight: 400; font-size: 15px; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
