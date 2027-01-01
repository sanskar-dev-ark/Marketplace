<template>
	<form style="display: flex; flex-direction: column; gap: 20px; font-size: 16px" @submit.prevent="next">
		<h1 v-if="!bare" style="margin: 0; font-size: 32px; font-weight: 600; letter-spacing: -.035em; line-height: 1.15">Log in</h1>
		<div v-if="!sent"><label class="label" for="li">Email or phone</label><input id="li" v-model="who" class="field big" autocomplete="username" @input="error = ''"></div>
		<div v-else><label class="label" for="code">6-digit code</label><input id="code" v-model="code" class="field big" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="letter-spacing: .3em" @input="error = ''"></div>
		<div v-if="error" role="alert" class="bad" style="margin-top: -12px">{{ error }}</div>
		<button class="btn main all" style="min-height: 44px; font-size: 15px; border-radius: 11px">{{ sent ? 'Log in' : 'Continue' }}</button>
		<div class="note"><SampleNote label="Trial">Sign-in is not connected yet, so no code is sent.</SampleNote><span v-if="sent" class="soft">Any 6 digits open the app.</span></div>
		<button v-if="sent" type="button" class="btn quiet" @click="sent = false; error = ''">Use a different email or phone</button>
	</form>
</template>

<script setup>
import { ref } from 'vue'
import { go } from '../router'
import { isContact } from '../signup'
import { db } from '../store'
defineProps({ bare: Boolean }) // bare: the page has a heading of its own
const who = ref(db.me.email)
const code = ref('')
const sent = ref(false)
const error = ref('')
function next() {
	const x = who.value.trim()
	if (!sent.value) { if (isContact(x)) sent.value = true; else error.value = 'Enter an email or phone number'; return }
	if (!/^\d{6}$/.test(code.value)) { error.value = 'Enter 6 digits'; return }
	Object.assign(db, { from: '' })
	db.me.email = x
	go('/home')
}
</script>

<style scoped>.note { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 14px; } .big { min-height: 44px !important; font-size: 16px !important; }</style>
