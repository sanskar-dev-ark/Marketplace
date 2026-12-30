<template>
	<Web title="Brands"><template #top><button type="button" class="btn main end" @click="pick(addBrand())"><Icon name="plus" :size="16" />Add brand</button></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><nav aria-label="Brands"><button v-for="x in brands" :key="x.id" type="button" :aria-pressed="x.id === id" @click="pick(x.id)"><BrandMark :brand="x" :size="28" />{{ x.name }}</button></nav>
			<main v-if="b" style="flex: 1 1 420px; min-width: 0; background: #fff; padding: 24px clamp(16px, 3vw, 40px) 40px; box-sizing: border-box"><form class="stack" style="max-width: 520px; margin: 0 auto; gap: 24px" @submit.prevent="save">
				<div><div class="head"><span style="font-weight: 500">Logo</span><Lock k="logo" /></div><div style="display: flex; align-items: center; gap: 14px"><BrandMark :brand="b" :size="64" /><label class="btn"><Icon name="upload" :size="16" />{{ b.logo ? 'Replace' : 'Upload logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Replace logo" @change="logo"></label><button v-if="b.logo" type="button" class="btn quiet" @click="b.logo = ''; b.newLogo = true">Remove</button></div></div>
				<div><div class="head"><span style="font-weight: 500">Colours</span><Lock k="col" /></div><div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px"><label v-for="(n, i) in ['Main', 'Accent', 'Dark']" :key="n" class="color"><i :style="{ background: b.c[i] }" />{{ n }}<small class="soft">{{ b.c[i].toUpperCase() }}</small><input type="color" :aria-label="`${n} colour`" :value="b.c[i]" @input="b.c = b.c.map((c, k) => (k === i ? $event.target.value : c))"></label></div></div>
				<div><div class="head"><span style="font-weight: 500">Business details</span><Lock k="det" /></div><div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px"><div><label class="label" for="bn">Name</label><input id="bn" v-model="b.name" class="field" maxlength="22"></div><div><label class="label" for="bp">Phone</label><input id="bp" v-model="b.phone" class="field" type="tel" maxlength="18" placeholder="Add a phone number"></div></div></div>
				<div><div class="label">Who uses this brand</div><a v-for="u in who" :key="u.id" :href="`/admin/users?id=${u.id}`" style="display: block; padding: 6px 0">{{ u.person }}, {{ u.n }}</a><span v-if="!who.length" class="soft">Nobody yet</span></div>
				<div style="display: flex; gap: 8px"><button class="btn main" :disabled="busy">{{ busy ? 'Saving…' : 'Save brand' }}</button><button v-if="!isOwn(b)" type="button" class="btn quiet end bad" @click="drop">Delete</button></div>
			</form></main>
			<aside v-if="b" aria-label="Preview"><h2 style="margin-bottom: 14px">How posts look</h2><div style="display: grid; gap: 12px"><Design v-for="(d, i) in previews(b).slice(0, 2)" :key="i" :d="d" :brand="b" style="width: 100%; border-radius: 12px" /></div></aside></div>
	</Web>
</template>

<script setup>
import { computed, h, ref } from 'vue'
import { useRoute } from 'vue-router'
import { oops, say } from '../actions'
import { addBrand, adm, brands, change, isOwn, keepBrand, users } from '../admin'
import { previews } from '../brands'
import { readLogo } from '../images'
import { copy } from '../store'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Web from '../parts/Web.vue'
const id = ref(''), b = ref(null), busy = ref(false)
const pick = (x) => { const found = brands.value.find((y) => y.id === x) ?? brands.value[0]; id.value = found.id; b.value = { photos: [], ...copy(found), locks: { ...found.locks } } }
pick(useRoute().query.id)
const Lock = ({ k }) => { const on = !!b.value.locks[k]; return h('button', { type: 'button', class: 'btn quiet', 'aria-pressed': on, style: { padding: 0, color: on ? '#1B43C9' : '#5A5E69' }, onClick: () => { b.value.locks[k] = !on } }, [h(Icon, { name: 'lock', size: 16 }), on ? 'Locked for users' : 'Users can edit']) }
Lock.props = ['k']
const who = computed(() => users.value.filter((u) => u.brands.includes(id.value)))
async function logo(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { b.value.logo = await readLogo(file); b.value.newLogo = true } catch (error) { oops(error) } }
async function save() {
	b.value.name = b.value.name.trim()
	if (!b.value.name) return say('Give the brand a name.', null, true)
	busy.value = true
	await keepBrand(b.value, b.value)
	busy.value = false
	pick(id.value)
}
const drop = () => { const { id: x, name } = b.value; change('brands', `${name} is deleted`, `deleted the brand ${name}`, () => { adm.brands = adm.brands.filter((y) => y.id !== x) }); pick('') }
</script>

<style scoped>
nav { flex: 0 1 250px; min-width: 220px; box-sizing: border-box; background: #fff; border-right: 1px solid #E3E4E9; padding: 10px; display: flex; flex-direction: column; gap: 2px; } nav button { min-height: 46px; display: flex; align-items: center; gap: 11px; padding: 0 10px; border: 0; border-radius: 9px; background: none; color: #101114; font-size: 14px; font-weight: 500; text-align: left; cursor: pointer; } nav [aria-pressed="true"] { background: #EDF1FF; }
aside { flex: 0 1 300px; min-width: 260px; box-sizing: border-box; background: #F6F6F8; border-left: 1px solid #E3E4E9; padding: 24px; } .color { position: relative; padding: 6px 8px 8px; border: 1px solid #CFD1D8; border-radius: 10px; cursor: pointer; } .color i { display: block; height: 44px; margin-bottom: 6px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(16,17,20,.08); } .color small { display: block; font-size: 13px; } .color input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
</style>
