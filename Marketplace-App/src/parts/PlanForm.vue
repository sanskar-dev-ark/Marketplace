<template>
	<form class="plan" @submit.prevent="save">
		<div class="two"><div><label class="label" :for="id + 'n'">Name</label><input :id="id + 'n'" v-model="f.n" class="field" maxlength="20"></div><div><label class="label" :for="id + 'p'">Price a month, ₹</label><input :id="id + 'p'" v-model="f.price" class="field" type="number" inputmode="numeric" min="0" max="1000000"></div></div>
		<div v-for="(x, k) in LIMITS" :key="k" class="row"><span class="ic" :class="x.tone"><Icon :name="x.icon" :size="19" /></span><label class="grow" :for="id + k">{{ NAME[k] }}</label><input :id="id + k" v-model="f[k]" class="field" type="number" inputmode="numeric" min="0" max="1000000" placeholder="No limit"></div>
		<p class="soft" style="margin: 0; font-size: 14px">Leave a number empty for no limit. {{ count ? `${count} user${count === 1 ? ' is' : 's are'} on this plan and feel${count === 1 ? 's' : ''} the change at once.` : 'Nobody is on this plan yet.' }}</p>
		<p v-if="error" role="alert" class="bad" style="margin: 0">{{ error }}</p>
		<div class="acts"><button class="btn main grow" :disabled="!dirty">Save plan</button><button v-if="!count && adm.plans.length > 1 && adm.company.plan !== p.id" type="button" class="btn quiet" style="color: #B4122E" @click="drop">Delete</button></div>
	</form>
</template>

<script setup>
// One plan: its price and what it allows. An empty number means no limit.
import { computed, reactive, ref, useId, watch } from 'vue'
import { adm, change } from '../admin'
import { LIMITS } from '../plans'
import Icon from './Icon.vue'
const props = defineProps({ p: { type: Object, required: true } })
const emit = defineEmits(['gone', 'saved'])
const id = useId(), error = ref(''), KEYS = ['price', ...Object.keys(LIMITS)]
const NAME = { posts: 'Posts a month', accounts: 'Social accounts', brands: 'Brands', people: 'People in the team', ai: 'AI designs a month' }
const f = reactive({})
watch(() => ({ ...props.p }), (p) => { for (const k of ['n', ...KEYS]) f[k] = p[k] ?? '' }, { immediate: true })
const read = (k) => { const t = String(f[k] ?? '').trim(); return t === '' ? (k === 'price' ? 0 : null) : Math.max(0, Math.min(1e6, Math.round(+t) || 0)) }
const dirty = computed(() => f.n.trim() !== props.p.n || KEYS.some((k) => read(k) !== props.p[k]))
const count = computed(() => adm.users.filter((u) => u.plan === props.p.id).length)
const keep = () => adm.plans.find((x) => x.id === props.p.id)
function save() {
	const n = f.n.trim()
	error.value = !n ? 'Give the plan a name' : adm.plans.some((x) => x.id !== props.p.id && x.n.toLowerCase() === n.toLowerCase()) ? 'There is already a plan with this name' : ''
	if (error.value) return
	change('plans', `${n} is saved`, `changed the plan ${n}`, () => Object.assign(keep(), { n, ...Object.fromEntries(KEYS.map((k) => [k, read(k)])) }))
	emit('saved')
}
function drop() { const { id: was, n } = props.p; change('plans', `${n} is deleted`, `deleted the plan ${n}`, () => { adm.plans = adm.plans.filter((x) => x.id !== was) }); emit('gone') }
</script>

<style scoped>
.plan { display: grid; gap: 14px; } .two { display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px; align-items: end; } .row { display: flex; align-items: center; gap: 12px; line-height: 1.3; } .row label { font-weight: 500; } .row .field { width: 116px; flex: none; text-align: right; } .field::placeholder { color: #55607E; opacity: 1; } .acts { display: flex; gap: 8px; }
.ic { flex: none; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 13px; } .a { background: #DCE6FF; color: #1237C4; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; }
</style>
