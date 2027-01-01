<template>
	<div>
		<div class="card" style="overflow: hidden"><component :is="fixed(p) ? 'div' : 'button'" v-for="(p, i) in db.team" :key="p.id" :type="fixed(p) ? null : 'button'" class="row" :style="{ borderTop: i ? '1px solid #E3E4E9' : 0, cursor: fixed(p) ? 'default' : 'pointer' }" :aria-label="fixed(p) ? null : `Edit ${p.n}, ${ROLE[p.r]}`" @click="fixed(p) || open(p)"><span class="ring" aria-hidden="true" :style="{ width: '42px', height: '42px', background: p.w ? '#EDF1FF' : '#DADCE3', color: p.w ? '#1B43C9' : null }"><Icon v-if="p.w" name="send" :size="17" /><template v-else>{{ initials(p.n) }}</template></span><span class="grow"><span style="display: block; font-weight: 500; overflow-wrap: anywhere">{{ p.me ? db.me.name + (seeing.id ? '' : ' (you)') : p.n }}</span><span class="soft" style="font-size: .93em">{{ p.w ? 'Invited, ' : '' }}{{ places(p) }}</span></span><span class="soft">{{ ROLE[p.r] }}</span><Icon v-if="!fixed(p)" name="next" class="soft" /><span v-else style="width: 18px" /></component></div>
		<div class="plan-note"><span v-if="m.max != null" class="soft">{{ m.n }} of {{ m.max }} people</span><SampleNote label="Trial">The team is kept on this device, and no invites are sent yet.</SampleNote></div>
		<Transition name="rise"><div v-if="s.is" class="cover" :class="{ phone }"><button type="button" class="veil" aria-label="Close" @click="s.is = ''" /><form v-pull="() => { s.is = '' }" role="dialog" aria-modal="true" :aria-label="title" class="box" @submit.prevent="save" @keydown.esc="s.is = ''">
			<div style="display: flex; align-items: flex-start; gap: 12px"><div class="grow"><h2 style="font-size: 20px; overflow-wrap: anywhere">{{ title }}</h2><div v-if="s.is === 'edit' && who.e" class="soft">{{ who.e }}</div></div><button type="button" class="btn quiet icon" aria-label="Cancel" @click="s.is = ''"><Icon name="close" :size="20" /></button></div>
			<template v-if="s.is === 'own'"><p style="margin: 0">{{ who.n }} gets full control of the business. You become an admin.</p><div style="display: flex; gap: 10px"><button type="button" class="btn grow" @click="s.is = 'edit'">Back</button><button type="button" class="btn main grow" @click="own">Make owner</button></div></template>
			<template v-else>
				<div v-if="s.is === 'new'"><label class="label" for="tm">Email or phone</label><input id="tm" v-model="s.em" class="field" autocomplete="off" :aria-invalid="s.er && !good" @input="s.er = false"><div v-if="s.er && !good" role="alert" class="bad" style="margin-top: 5px">Enter an email or phone number</div></div>
				<div><div class="label">Role</div><div role="radiogroup" aria-label="Role" style="display: grid; gap: 8px"><button v-for="[k, note] in [['admin', 'Everything, with accounts and team'], ['editor', 'Create, schedule and reply'], ['viewer', 'See calendar and insights']]" :key="k" type="button" role="radio" :aria-checked="s.r === k" class="role" @click="s.r = k"><span class="grow"><b>{{ ROLE[k] }}</b><span class="soft" style="display: block">{{ note }}</span></span><i /></button></div></div>
				<div><div class="label">Brands</div><button v-for="b in db.brands" :key="b.id" type="button" role="checkbox" :aria-checked="s.b.includes(b.id)" class="tick" @click="s.b = s.b.includes(b.id) ? s.b.filter((x) => x !== b.id) : [...s.b, b.id]"><span class="sq"><Icon v-if="s.b.includes(b.id)" name="check" :size="13" bold /></span><BrandMark :brand="b" :size="28" />{{ b.name }}</button><div v-if="s.er && !s.b.length" role="alert" class="bad">Choose at least one brand</div></div>
				<button class="btn main all">{{ s.is === 'new' ? 'Add invite' : 'Save' }}</button>
				<button v-if="s.is === 'edit' && !seeing.id" type="button" class="btn all" @click="seeAs(who)"><Icon name="eye" />See the app as {{ who.n.split(/[ @]/)[0] }}</button>
				<div v-if="s.is === 'edit'" style="display: flex; flex-wrap: wrap; gap: 4px; justify-content: space-between"><button v-if="!who.w" type="button" class="btn quiet" style="padding: 0" @click="s.is = 'own'">Make owner</button><button type="button" class="btn quiet" style="padding: 0; color: #B42318; margin-left: auto" @click="drop">{{ who.w ? 'Cancel invite' : 'Remove' }}</button></div>
			</template>
		</form></div></Transition>
	</div>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { say } from '../actions'
import { seeAs } from '../entry'
import { meter, room } from '../plans'
import { isContact } from '../signup'
import { ROLE, copy, db, initials, newId, seeing } from '../store'
import BrandMark from './BrandMark.vue'
import Icon from './Icon.vue'

const props = defineProps({ phone: Boolean, invite: Boolean })
const s = reactive({ is: '', id: '', em: '', r: 'editor', b: [], er: false })
const who = computed(() => db.team.find((p) => p.id === s.id) ?? {})
const m = computed(() => meter('people'))
const title = computed(() => (s.is === 'own' ? `Make ${who.value.n} the owner?` : s.is === 'edit' ? who.value.n : 'Invite a person'))
const fixed = (p) => p.me || p.r === 'owner'
const places = (p) => { const names = db.brands.filter((b) => p.r === 'owner' || p.b.includes(b.id)).map((b) => b.name); return names.length === db.brands.length ? 'All brands' : names.join(', ') || 'No brand' }
const good = computed(() => isContact(s.em))
const add = () => Object.assign(s, { is: 'new', id: '', em: '', r: 'editor', b: [db.cur], er: false })
const open = (p) => Object.assign(s, { is: 'edit', id: p.id, r: p.r, b: [...p.b], er: false })
const change = (text, work) => { const was = copy(db.team); work(); s.is = ''; say(text, { label: 'Undo', go: () => { db.team = was } }) }
async function save() {
	if (!s.b.length || (s.is === 'new' && !good.value)) { s.er = true; return }
	const em = s.em.trim()
	if (s.is === 'edit') return change(`${who.value.n} is updated`, () => Object.assign(who.value, { r: s.r, b: [...s.b] }))
	if (db.team.some((p) => p.n === em || p.e === em)) return say(`${em} is already in the team.`, null, true)
	if (!(await room('people'))) return
	change(`${em} is added to the team`, () => db.team.push({ id: newId(), n: em, e: '', r: s.r, b: [...s.b], w: true }))
}
const drop = () => { const { id, n, w } = who.value; change(w ? 'Invite cancelled' : `${n} is removed`, () => { db.team = db.team.filter((p) => p.id !== id) }) }
const own = () => { const { id, n } = who.value; change(`${n} is now the owner`, () => { for (const p of db.team) if (p.id === id) p.r = 'owner'; else if (p.r === 'owner') p.r = 'admin' }) }
if (props.invite) add()
defineExpose({ add })
</script>

<style scoped>.plan-note { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin: 12px 0; font-size: 14px; } 
.row { width: 100%; box-sizing: border-box; min-height: 70px; padding: 10px 18px; border: 0; background: none; color: #101114; display: flex; align-items: center; gap: 14px; font-size: inherit; line-height: 1.4; text-align: left; } b { font-weight: 600; }
.cover { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; padding: 16px; } .veil { position: absolute; inset: 0; border: 0; background: rgba(16,17,20,.45); } .box { position: relative; width: 440px; max-height: calc(100dvh - 32px); overflow-y: auto; box-sizing: border-box; padding: 20px 22px 18px; border-radius: 18px; background: #fff; box-shadow: 0 30px 80px -20px rgba(16,17,20,.5); display: flex; flex-direction: column; gap: 18px; } .cover.phone { padding: 0; align-items: flex-end; } .phone .box { width: 100%; border-radius: 22px 22px 0 0; padding-bottom: 30px; }
.role { width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border: 1px solid #E3E4E9; border-radius: 12px; background: #fff; color: #101114; font-size: inherit; text-align: left; cursor: pointer; } .role i { flex: none; width: 20px; height: 20px; box-sizing: border-box; border: 1.5px solid #8E929D; border-radius: 99px; } .role[aria-checked="true"] { border-color: #2152F3; background: #EDF1FF; } .role[aria-checked="true"] i { border: 6px solid #2152F3; }
.tick { width: 100%; min-height: 46px; padding: 0; border: 0; background: none; color: #101114; display: flex; align-items: center; gap: 12px; font-size: inherit; font-weight: 500; cursor: pointer; } .sq { flex: none; width: 20px; height: 20px; box-sizing: border-box; border: 1.5px solid #8E929D; border-radius: 6px; color: #fff; display: flex; align-items: center; justify-content: center; } [aria-checked="true"] .sq { background: #2152F3; border-color: #2152F3; }
</style>
