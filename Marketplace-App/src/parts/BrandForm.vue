<template>
	<div v-if="b" class="both" :class="{ phone }"><div v-if="phone" class="looks"><Design v-for="(d, i) in previews(b).slice(0, 2)" :key="i" :d="d" :brand="b" square style="width: 100%; border-radius: 16px" /></div>
		<form class="stack" style="gap: 24px" @submit.prevent="save">
				<div><div class="head"><span style="font-weight: 500">Logo</span><Lock k="logo" /></div><div style="display: flex; align-items: center; gap: 14px"><BrandMark :brand="b" :size="64" /><label class="btn"><Icon name="upload" :size="16" />{{ b.logo ? 'Replace' : 'Upload logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Replace logo" @change="logo"></label><button v-if="b.logo" type="button" class="btn quiet" @click="b.logo = ''; b.newLogo = true">Remove</button></div></div>
				<div><div class="head"><span style="font-weight: 500">Colours</span><Lock k="col" /></div><div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px"><label v-for="(n, i) in ['Main', 'Accent', 'Dark']" :key="n" class="color"><i :style="{ background: b.c[i] }" />{{ n }}<small class="soft">{{ b.c[i].toUpperCase() }}</small><input type="color" :aria-label="`${n} colour`" :value="b.c[i]" @input="b.c = b.c.map((c, k) => (k === i ? $event.target.value : c))"></label></div></div>
				<div><div class="head"><span style="font-weight: 500">Business details</span><Lock k="det" /></div><div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px"><div><label class="label" for="bn">Name</label><input id="bn" v-model="b.name" class="field" maxlength="22"></div><div><label class="label" for="bp">Phone</label><input id="bp" v-model="b.phone" class="field" type="tel" maxlength="18" placeholder="Add a phone number"></div></div></div>
				<div><div class="label">Who uses this brand</div><a v-for="u in who" :key="u.id" :href="`/admin/users?id=${u.id}`" style="display: block; padding: 10px 0">{{ u.person }}, {{ u.n }}</a><span v-if="!who.length" class="soft">Nobody yet</span></div>
				<div style="display: flex; gap: 8px"><button class="btn main" :disabled="busy">{{ busy ? 'Saving…' : 'Save brand' }}</button><button v-if="!isOwn(b)" type="button" class="btn quiet end bad" @click="drop">Delete</button></div>
			</form>
		<aside v-if="!phone" aria-label="Preview"><h2 style="margin-bottom: 14px">How posts look</h2><div style="display: grid; gap: 12px"><Design v-for="(d, i) in previews(b).slice(0, 2)" :key="i" :d="d" :brand="b" style="width: 100%; border-radius: 12px" /></div></aside></div>
</template>

<script setup>
// A brand as the admin changes it, with what its users may change themselves.
import { computed, h, ref, watch } from 'vue'
import { oops, say } from '../actions'
import { adm, brands, change, isOwn, keepBrand, users } from '../admin'
import { previews } from '../brands'
import { readLogo } from '../images'
import { copy } from '../store'
import BrandMark from './BrandMark.vue'
import Design from './Design.vue'
import Icon from './Icon.vue'
const props = defineProps({ id: String, phone: Boolean })
const emit = defineEmits(['saved', 'gone'])
const busy = ref(false)
const b = ref(null)
const take = () => { const found = brands.value.find((x) => x.id === props.id); if (found) b.value = { photos: [], ...copy(found), locks: { ...found.locks } } }
watch(() => props.id, take, { immediate: true })
const Lock = ({ k }) => { const on = !!b.value.locks[k]; return h('button', { type: 'button', class: 'btn quiet', 'aria-pressed': on, style: { padding: 0, color: on ? '#1B43C9' : '#5A5E69' }, onClick: () => { b.value.locks[k] = !on } }, [h(Icon, { name: 'lock', size: 16 }), on ? 'Locked for users' : 'Users can edit']) }
Lock.props = ['k']
const who = computed(() => users.value.filter((u) => u.brands.includes(props.id)))
async function logo(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { b.value.logo = await readLogo(file); b.value.newLogo = true } catch (error) { oops(error) } }
async function save() {
	b.value.name = b.value.name.trim()
	if (!b.value.name) return say('Give the brand a name.', null, true)
	busy.value = true
	await keepBrand(b.value, b.value)
	busy.value = false
	take()
	emit('saved')
}
const drop = () => { const { id: x, name } = b.value; change('brands', `${name} is deleted`, `deleted the brand ${name}`, () => { adm.brands = adm.brands.filter((y) => y.id !== x) }); emit('gone') }
</script>

<style scoped>
.both { display: grid; grid-template-columns: minmax(0, 520px) 250px; justify-content: center; align-items: start; gap: 32px; } .both.phone { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; } .looks { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } @media (max-width: 1180px) { .both { grid-template-columns: minmax(0, 520px); } }
.color { position: relative; padding: 6px 8px 8px; border: 1px solid #CFD1D8; border-radius: 10px; cursor: pointer; } .color i { display: block; height: 44px; margin-bottom: 6px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(16,17,20,.08); } .color small { display: block; font-size: 13px; } .color input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
</style>
