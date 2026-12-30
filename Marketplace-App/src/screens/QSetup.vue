<template>
	<Phone :title="n === 1 ? 'Create your account' : 'Set your brand'" :back="n === 1 ? '/' : ''">
		<template v-if="n === 2" #head><button type="button" class="back" aria-label="Back to your details" @click="n = 1"><Icon name="back" :size="24" bold /></button><h1>Set your brand</h1><span class="soft">2 of 2</span></template>
		<template v-if="n === 1" #top><span class="soft">1 of 2</span></template>
		<template #hero><div v-if="n === 1" class="hi"><p>A few seconds, and you can make your first post.</p></div><div v-else class="stage"><Design v-for="(d, i) in designs" :key="i" :d="d" :brand="shown" style="flex: none; width: 158px; border-radius: 20px; box-shadow: 0 20px 30px -16px rgba(4,14,66,.8)" /></div></template>
		<form v-if="n === 1" id="me" class="stack" style="gap: 22px" @submit.prevent="next">
			<div><label class="label" for="nm">Your name</label><input id="nm" v-model="me.name" class="field" maxlength="40" autocomplete="name" @input="error = ''"></div>
			<div><label class="label" for="em">Email or phone</label><input id="em" v-model="me.email" class="field" maxlength="80" autocomplete="username" autocapitalize="off" @input="error = ''"><p class="soft" style="margin: 8px 0 0; font-size: 15px">You log in with this. Trial: sign-in is not connected yet, so no code is sent.</p></div>
			<div v-if="error" role="alert" class="bad">{{ error }}</div>
			<p class="soft" style="margin: 0">Already have an account? <a href="/login" class="blue" style="display: inline-block; padding: 10px 4px">Log in</a></p>
		</form>
		<div v-else class="stack" style="gap: 22px">
			<div><label class="label" for="bn">Business name</label><input id="bn" v-model="s.b.name" class="field" maxlength="22" autocomplete="organization" placeholder="For example, Northside Club" @input="s.error = ''"><div v-if="s.error" role="alert" class="bad" style="margin-top: 6px; font-size: 15px">{{ s.error }}</div></div>
			<div><div class="label">What do you do?</div><div role="group" aria-label="What do you do?" class="kinds"><button v-for="k in KINDS" :key="k[0]" type="button" :aria-pressed="s.kind === k[0]" @click="s.kind = k[0]">{{ k[1] }}</button></div></div>
			<div><div class="label">Brand colours</div><div role="group" aria-label="Brand colours" class="sets"><button v-for="[name, ...c] in SETS" :key="name" type="button" :aria-label="name" :aria-pressed="c.join() === s.b.c.join()" :style="{ background: `linear-gradient(90deg, ${c[0]} 50%, ${c[1]} 50% 75%, ${c[2]} 75%)` }" @click="s.b.c = c" /></div>
				<div class="own"><label v-for="(name, i) in ['Main', 'Accent', 'Dark']" :key="name"><i :style="{ background: s.b.c[i] }" />{{ name }}<input type="color" :aria-label="`${name} colour`" :value="s.b.c[i]" @input="s.b.c = s.b.c.map((x, k) => (k === i ? $event.target.value : x))"></label></div></div>
			<div><div class="label">Headline font</div><Seg v-model="s.b.f" label="Headline font" :options="[['serif', 'Classic'], ['modern', 'Modern'], ['bold', 'Bold'], ['hand', 'Script']]" /></div>
			<div><div class="label">Logo</div><div style="display: flex; align-items: center; gap: 12px"><BrandMark :brand="shown" :size="56" /><label class="btn"><Icon name="upload" />{{ s.b.logo ? 'Change logo' : 'Upload logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Upload logo" @change="logo"></label><button v-if="s.b.logo" type="button" class="btn quiet" style="padding: 0 4px" @click="s.b.logo = ''">Remove</button></div></div>
		</div>
		<template #foot><button :key="n" :type="n === 1 ? 'submit' : 'button'" :form="n === 1 ? 'me' : null" class="btn main all" :disabled="s.busy" @click="n === 2 && next()">{{ s.busy ? 'Saving…' : 'Continue' }}</button></template>
	</Phone>
</template>

<script setup>
import { nextTick, reactive, ref } from 'vue'
import { go } from '../router'
import { KINDS, SETS, signMe, useSetup } from '../signup'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
const { s, shown, designs, logo, add } = useSetup()
const n = ref(1), me = reactive({ name: '', email: '' }), error = ref('')
async function next() {
	if (n.value === 2) { if (await add()) go('/accounts'); return }
	error.value = signMe(me)
	if (error.value) return
	n.value = 2
	nextTick(() => document.querySelector('.u.q > .scroll')?.scrollTo(0, 0))
}
</script>

<style scoped>
.hi p { margin: 0; font: 700 28px/1.15 var(--display); letter-spacing: -.03em; }
.stage { margin: 0 -20px; padding: 2px 20px 10px; display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 20px; scrollbar-width: none; } .stage > * { scroll-snap-align: start; }
.kinds { display: flex; gap: 8px; margin: 0 -20px; padding: 2px 20px; overflow-x: auto; scrollbar-width: none; } .kinds button { flex: none; min-height: 44px; padding: 0 16px; border: 0; border-radius: 99px; background: #fff; box-shadow: var(--lift); color: #0D1533; font-size: 15px; font-weight: 600; cursor: pointer; transition: background-color .2s, color .2s, transform .25s cubic-bezier(.3, 1.8, .5, 1); } .kinds button:active, .sets button:active { transform: scale(.94); } .kinds [aria-pressed="true"] { background: #2152F3; color: #fff; }
.sets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; } .sets button { height: 52px; padding: 0; border: 3px solid #fff; border-radius: 16px; transition: transform .25s cubic-bezier(.3, 1.8, .5, 1); box-shadow: 0 0 0 2px #D3D6DE; cursor: pointer; } .sets [aria-pressed="true"] { box-shadow: 0 0 0 2px #2152F3; }
.own { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 14px; } .own label { position: relative; display: flex; align-items: center; gap: 9px; min-height: 48px; padding: 0 10px; border-radius: 16px; background: #fff; box-shadow: var(--lift); font-size: 15px; } .own i { width: 26px; height: 26px; border-radius: 9px; } .own input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
</style>
