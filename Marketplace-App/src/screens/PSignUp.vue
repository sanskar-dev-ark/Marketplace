<template>
	<div class="u" style="min-height: 100vh; display: flex; flex-wrap: wrap; background: #fff">
		<main style="flex: 1 1 420px; min-width: 0; box-sizing: border-box; padding: 24px clamp(16px, 4vw, 48px) 48px; display: flex; flex-direction: column"><div style="display: flex; justify-content: space-between; align-items: center"><a href="/"><Logo /></a><span class="soft">Step {{ n }} of 3</span></div>
			<form style="width: 100%; max-width: 420px; margin: auto; display: flex; flex-direction: column; gap: 20px; font-size: 15px" @submit.prevent="next">
				<h1>{{ ['Create your account', 'Add your brand', 'Connect your accounts'][n - 1] }}</h1>
				<template v-if="n === 1"><div><label class="label" for="nm">Your name</label><input id="nm" v-model="me.name" class="field big" maxlength="40" autocomplete="name"></div><div><label class="label" for="em">Email</label><input id="em" v-model="me.email" class="field big" type="email" autocomplete="email"></div><div class="soft">Trial: sign-in is not connected yet, so no code is emailed.</div></template>
				<template v-else-if="n === 2">
					<div><label class="label" for="bn">Business name</label><input id="bn" v-model="s.b.name" class="field big" maxlength="22" placeholder="For example, Northside Club" @input="s.error = ''"></div>
					<div><label class="label" for="bt">Type of business</label><select id="bt" v-model="s.kind" class="field big"><option v-for="k in KINDS" :key="k[0]" :value="k[0]">{{ k[1] }}</option></select></div>
					<div><span class="label">Brand colours</span><div role="group" aria-label="Brand colours" class="sets"><button v-for="[name, ...c] in SETS" :key="name" type="button" :aria-label="name" :aria-pressed="c.join() === s.b.c.join()" :style="{ background: `linear-gradient(90deg, ${c[0]} 50%, ${c[1]} 50% 75%, ${c[2]} 75%)` }" @click="s.b.c = c" /></div></div>
					<div style="display: flex; align-items: center; gap: 12px"><BrandMark :brand="shown" :size="48" /><label class="btn" style="min-height: 46px"><Icon name="upload" />{{ s.b.logo ? 'Change logo' : 'Upload your logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Upload your logo" @change="logo"></label></div>
				</template>
				<div v-else class="card" style="border-radius: 12px"><div v-for="(x, i) in networks" :key="x.n" :style="{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderTop: i ? '1px solid #E3E4E9' : 0 }"><Net :n="x.n" :size="30" /><span class="grow" style="font-weight: 500">{{ x.name }}</span><span v-if="x.on" class="tag done"><Icon name="check" :size="13" bold />Connected</span><a v-else href="/accounts" class="btn">Connect</a></div></div>
				<div v-if="error || s.error" role="alert" class="bad">{{ error || s.error }}</div>
				<div style="display: flex; gap: 10px"><button v-if="n === 2" type="button" class="btn tall" @click="n--">Back</button><button class="btn main tall grow" :disabled="s.busy">{{ n === 3 ? 'Go to home' : 'Continue' }}</button></div>
			</form>
		</main>
		<aside class="side" aria-label="Your posts"><div style="width: 100%; max-width: 460px; display: grid; grid-template-columns: 1fr 1fr; gap: 18px"><div v-for="(d, i) in designs" :key="i" class="card" :style="{ padding: '8px 8px 10px', gridColumn: i ? null : '1 / -1' }"><Design :d="d" :brand="shown" style="width: 100%; border-radius: 9px" /><div class="soft" style="margin: 8px 4px 0; display: flex; justify-content: space-between; align-items: center">{{ ['Sat, 7:30 am', 'Mon, 7:00 am', 'Tue, 12:00 pm'][i] }}<span class="nets"><Net n="fb" :size="15" /><Net n="ig" :size="15" /></span></div></div></div></aside>
	</div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { loadOnce, networks } from '../accounts'
import { go } from '../router'
import { KINDS, SETS, useSetup } from '../signup'
import { db } from '../store'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Logo from '../parts/Logo.vue'
import Net from '../parts/Net.vue'
loadOnce()
const { s, shown, designs, logo, add } = useSetup()
const n = ref(1)
const me = reactive({ name: '', email: '' })
const error = ref('')
async function next() {
	error.value = ''
	if (n.value === 3) return go('/home')
	if (n.value === 1) { if (!me.name.trim()) { error.value = 'Add your name'; return } if (!/^\S+@\S+\.\S+$/.test(me.email.trim())) { error.value = 'Enter your email'; return } Object.assign(db.me, { name: me.name.trim(), email: me.email.trim() }) } else if (!(await add())) return
	n.value++
}
</script>

<style scoped>
h1 { margin: 0 0 4px; font-size: 32px; line-height: 1.15; letter-spacing: -.035em; font-weight: 600; } .big { min-height: 46px !important; font-size: 16px !important; } .tall { min-height: 48px !important; font-size: 16px !important; border-radius: 11px !important; }
.side { flex: 1 1 420px; background: #F6F6F8; border-left: 1px solid #E3E4E9; display: flex; align-items: center; justify-content: center; padding: 48px; box-sizing: border-box; } .sets { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; } .sets button { height: 44px; padding: 0; border: 2px solid #fff; border-radius: 11px; box-shadow: 0 0 0 2px #D3D6DE; cursor: pointer; } .sets [aria-pressed="true"] { box-shadow: 0 0 0 2px #2152F3; }
</style>
