<template>
	<Phone title="Set your brand" back="/">
		<div class="stage"><Design v-for="(d, i) in designs" :key="i" :d="d" :brand="shown" style="flex: none; width: 176px; border-radius: 14px; box-shadow: 0 16px 28px -16px rgba(16,17,20,.55)" /></div>
		<div class="stack" style="gap: 22px">
			<div><label class="label" for="bn">Business name</label><input id="bn" v-model="s.b.name" class="field" maxlength="22" autocomplete="organization" placeholder="For example, Northside Club" @input="s.error = ''"><div v-if="s.error" role="alert" class="bad" style="margin-top: 6px; font-size: 15px">{{ s.error }}</div></div>
			<div><div class="label">What do you do?</div><div role="group" aria-label="What do you do?" class="kinds"><button v-for="k in KINDS" :key="k[0]" type="button" :aria-pressed="s.kind === k[0]" @click="s.kind = k[0]">{{ k[1] }}</button></div></div>
			<div><div class="label">Brand colours</div><div role="group" aria-label="Brand colours" class="sets"><button v-for="[name, ...c] in SETS" :key="name" type="button" :aria-label="name" :aria-pressed="c.join() === s.b.c.join()" :style="{ background: `linear-gradient(90deg, ${c[0]} 50%, ${c[1]} 50% 75%, ${c[2]} 75%)` }" @click="s.b.c = c" /></div>
				<div class="own"><label v-for="(name, i) in ['Main', 'Accent', 'Dark']" :key="name"><i :style="{ background: s.b.c[i] }" />{{ name }}<input type="color" :aria-label="`${name} colour`" :value="s.b.c[i]" @input="s.b.c = s.b.c.map((x, k) => (k === i ? $event.target.value : x))"></label></div></div>
			<div><div class="label">Headline font</div><Seg v-model="s.b.f" label="Headline font" :options="[['serif', 'Classic'], ['modern', 'Modern'], ['bold', 'Bold'], ['hand', 'Script']]" /></div>
			<div><div class="label">Logo</div><div style="display: flex; align-items: center; gap: 12px"><BrandMark :brand="shown" :size="56" /><label class="btn"><Icon name="upload" />{{ s.b.logo ? 'Change logo' : 'Upload logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Upload logo" @change="logo"></label><button v-if="s.b.logo" type="button" class="btn quiet" style="padding: 0 4px" @click="s.b.logo = ''">Remove</button></div></div>
		</div>
		<template #foot><button type="button" class="btn main all" :disabled="s.busy" @click="next">{{ s.busy ? 'Saving…' : 'Continue' }}</button></template>
	</Phone>
</template>

<script setup>
import { go } from '../router'
import { KINDS, SETS, useSetup } from '../signup'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
const { s, shown, designs, logo, add } = useSetup()
const next = async () => { if (await add()) go('/accounts') }
</script>

<style scoped>
.stage { position: sticky; top: -6px; z-index: 3; margin: -6px -20px 20px; padding: 14px 20px; background: #E9ECF4; display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; }
.kinds { display: flex; gap: 8px; margin: 0 -20px; padding: 2px 20px; overflow-x: auto; scrollbar-width: none; } .kinds button { flex: none; min-height: 44px; padding: 0 16px; border: 1px solid #D3D6DE; border-radius: 99px; background: #fff; color: #101114; font-size: 15px; font-weight: 500; cursor: pointer; } .kinds [aria-pressed="true"] { background: #101114; border-color: #101114; color: #fff; }
.sets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; } .sets button { height: 48px; padding: 0; border: 2px solid #fff; border-radius: 12px; box-shadow: 0 0 0 2px #D3D6DE; cursor: pointer; } .sets [aria-pressed="true"] { box-shadow: 0 0 0 2px #2152F3; }
.own { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 14px; } .own label { position: relative; display: flex; align-items: center; gap: 9px; min-height: 48px; padding: 0 10px; border: 1px solid #D3D6DE; border-radius: 12px; background: #fff; font-size: 15px; } .own i { width: 26px; height: 26px; border-radius: 7px; } .own input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
</style>
