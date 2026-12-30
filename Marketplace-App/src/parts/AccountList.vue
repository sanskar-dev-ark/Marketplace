<template>
	<div class="accs">
		<div class="card top-row"><BrandMark :brand="brand" :size="44" /><span class="grow"><b>{{ brand.name }}</b><span class="soft">{{ on ? `Uses ${on} account${on === 1 ? '' : 's'}` : 'Uses no account yet' }}</span></span><a v-if="phone && myBrands.length > 1" href="/brands" class="btn">Switch</a></div>
		<a v-if="can('plan')" href="/plan" class="card meter"><span class="grow"><span class="line"><b>{{ m.n }}{{ m.max == null ? '' : ` of ${m.max}` }}</b><span class="soft">accounts in use, all brands</span></span><Bar v-if="m.max != null" :p="m.p" /></span><Icon name="next" class="soft" /></a>
		<p v-if="s.message" role="status" class="says"><span class="grow">{{ s.message }}</span><button type="button" aria-label="Close message" @click="s.message = ''"><Icon name="close" /></button></p>

		<section v-for="x in groups" :key="x.n" :aria-label="x.name" class="card group">
			<div class="net"><Net :n="x.n" :size="36" /><span class="grow"><b>{{ x.name }}</b><span class="soft" :class="{ bad: x.again }">{{ x.note }}</span></span>
				<button v-if="x.again" type="button" class="btn main" :disabled="s.busy" @click="signIn(x.n)">Sign in again</button>
				<button v-else-if="x.half" type="button" class="btn main" @click="openBox('pick', x.n)">Finish</button>
				<button v-else type="button" class="btn" :class="{ round: x.list.length }" :aria-label="x.list.length ? `Add another ${x.name} account` : `Connect ${x.name}`" @click="openBox('add', x.n)"><Icon v-if="x.list.length" name="plus" bold /><template v-else>Connect</template></button></div>
			<div v-for="a in x.list" :key="a.id" class="one">
				<button type="button" class="name" :aria-label="`${a.name}, details`" @click="openBox('one', a.n, a.id)"><span class="pic" :style="{ background: TINT[a.n][0], color: TINT[a.n][1] }" aria-hidden="true">{{ initials(a.name.replace('@', '')) }}</span><span class="grow"><b>{{ a.name }}</b><span class="tag" :class="tagOf(a)[1]">{{ tagOf(a)[0] }}</span></span></button>
				<button type="button" role="switch" class="switch" :aria-checked="serving(a)" :aria-label="`Use ${a.name} for ${brand.name}`" @click="flip(a)" />
			</div>
		</section>
		<section class="card group soon" aria-label="Coming soon"><div v-for="n in ['x', 'yt']" :key="n" class="net"><Net :n="n" :size="36" /><b class="grow">{{ NAMES[n] }}</b><span class="soft">Coming soon</span></div></section>

		<Transition name="rise"><Box v-if="s.box === 'add'" :title="`Add ${s.n === 'ig' ? 'an' : 'a'} ${NAMES[s.n]} account`" @close="s.box = ''">
			<button type="button" class="pick" :disabled="s.busy || switchedOff(s.n)" @click="signInTo"><span class="ic a"><Icon name="accounts" :size="21" /></span><span class="grow"><b>{{ signedIn(s.n) ? 'Sign in with a different account' : `Sign in to ${NAMES[s.n]}` }}</b><span class="soft">{{ switchedOff(s.n) ? 'Not set up on the server yet' : signedIn(s.n) ? 'The server keeps one sign-in for each network, so this replaces the one you have' : 'Every page you manage there joins your list' }}</span></span></button>
			<form class="sample" @submit.prevent="add"><label class="label" for="an">Or add a sample account</label><p class="soft">To see how several accounts work together. Nothing is sent to it.</p><div class="put"><input id="an" v-model="name" class="field" maxlength="40" :placeholder="s.n === 'ig' ? '@your.second.profile' : 'Name of the page'" autocomplete="off"><button class="btn main" :disabled="!name.trim()">Add</button></div></form>
		</Box></Transition>
		<Transition name="rise"><Box v-if="s.box === 'pick'" :title="`Choose your ${nounOf(s.n)}`" @close="s.box = ''">
			<p class="soft" style="margin: 0">Posts to {{ NAMES[s.n] }} go here. You can change it at any time.</p>
			<button v-for="p in s.places[s.n] ?? []" :key="p.id" type="button" class="pick" :disabled="s.busy || !p.canPost" @click="makeLive({ id: `${s.n}:${p.id}`, n: s.n, name: p.name })"><span class="pic" aria-hidden="true">{{ initials(p.name.replace('@', '')) }}</span><span class="grow"><b>{{ p.name }}</b><span class="soft">{{ p.canPost ? p.detail : 'You may not post here' }}</span></span><Icon name="next" class="soft" /></button>
			<p v-if="!s.places[s.n]?.length" class="none">No {{ nounOf(s.n) }} was found on this sign-in.</p>
		</Box></Transition>
		<Transition name="rise"><Box v-if="s.box === 'one' && one" :title="one.name" @close="s.box = ''">
			<div class="lead"><Net :n="one.n" :size="30" /><span class="grow soft">{{ one.live ? `Posts to ${NAMES[one.n]} are sent here.` : one.real ? `Signed in, but posts are not sent here yet: the server posts to one ${NAMES[one.n]} ${nounOf(one.n)} for now.` : 'A sample account. You can choose it for posts, but nothing is sent to it.' }}</span></div>
			<div><div class="label">Brands that use it</div><button v-for="b in db.brands" :key="b.id" type="button" role="switch" class="switch" :aria-checked="one.brands === null || one.brands.includes(b.id)" @click="flip(one, b.id)"><span class="brand"><BrandMark :brand="b" :size="30" />{{ b.name }}</span></button></div>
			<button v-if="one.real && !one.live && !one.again" type="button" class="btn main" :disabled="s.busy" @click="makeLive(one)">{{ s.busy ? 'One moment…' : 'Send posts here instead' }}</button>
			<button type="button" class="btn cut" :disabled="s.busy" @click="cut">{{ one.real ? `Disconnect ${NAMES[one.n]}` : 'Remove account' }}</button>
		</Box></Transition>
	</div>
</template>

<script setup>
// Every social account, by network, with a switch for the brand in use. Shared by the web and phone pages.
import { computed, ref, watch } from 'vue'
import { NAMES, accounts, addSample, disconnect, dropSample, makeLive, networks, nounOf, openBox, s, signIn, signedIn, switchedOff, turn, useAccounts } from '../accounts'
import { ask } from '../confirm'
import { meter, room } from '../plans'
import { brandOf, can, db, initials, myBrands } from '../store'
import Bar from './Bar.vue'
import Box from './Box.vue'
import BrandMark from './BrandMark.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
defineProps({ phone: Boolean })
useAccounts()
const TINT = { fb: ['#DCE9FF', '#0B4DA8'], ig: ['#FFDDE8', '#9C1246'], li: ['#D9E8F8', '#0A3F78'], g: ['#DDF3E2', '#14602A'] }
const brand = computed(() => brandOf())
const m = computed(() => meter('accounts'))
const serving = (a, id = brand.value.id) => a.brands === null || a.brands.includes(id)
const on = computed(() => accounts.value.filter((a) => serving(a)).length)
const groups = computed(() => networks.value.map((x) => {
	const list = accounts.value.filter((a) => a.n === x.n), again = list.some((a) => a.again), n = list.filter((a) => serving(a)).length
	return { n: x.n, name: x.name, half: x.half, list, again, note: again ? 'You were signed out' : x.half ? 'Choose a page to finish' : !list.length ? 'Not connected' : `${n} of ${list.length} used by this brand` }
}))
const one = computed(() => accounts.value.find((a) => a.id === s.id))
const tagOf = (a) => (a.again ? ['Signed out', 'err'] : a.live ? ['Posts are sent here', 'done'] : a.real ? ['Not sending yet', 'wait'] : ['Sample', 'wait'])
const name = ref('')
watch(() => s.box, () => { name.value = '' })
/** An account no brand used yet counts for the plan once it is switched on. */
async function flip(a, id = brand.value.id) { const to = !serving(a, id); if (to && a.brands?.length === 0 && !(await room('accounts'))) return; turn(a, id, to) }
async function add() { const n = s.n, text = name.value.trim(); if (!text || !(await room('accounts'))) return; addSample(n, text) }
async function signInTo() { if (signedIn(s.n) || (await room('accounts'))) signIn(s.n) }
async function cut() {
	const a = one.value
	if ((await ask({ tone: 'out', icon: 'accounts', title: a.real ? `Disconnect ${NAMES[a.n]}?` : `Remove ${a.name}?`, text: a.real ? `You are signed out of ${NAMES[a.n]}, for every brand. Scheduled posts do not go out there until you connect it again.` : 'It is taken off every brand. Posts that were made for it stay in your calendar.', buttons: [{ id: 'yes', label: a.real ? 'Disconnect' : 'Remove', icon: a.real ? 'close' : 'trash' }] })) !== 'yes') return
	if (a.real) disconnect(a.n); else dropSample(a)
}
</script>

<style scoped>
.accs { display: grid; gap: 14px; } b { font-weight: 600; } .top-row { display: flex; align-items: center; gap: 13px; padding: 12px 14px; line-height: 1.35; } .top-row b, .top-row .soft { display: block; } .top-row .btn { min-height: 44px; }
.meter { display: flex; align-items: center; gap: 12px; padding: 13px 14px 14px 16px; } .line { display: flex; align-items: baseline; gap: 7px; margin-bottom: 8px; } .line .soft { font-size: .93em; }
.says { margin: 0; display: flex; align-items: center; gap: 10px; padding: 4px 4px 4px 16px; border-radius: 14px; background: #0B1F6B; color: #fff; font-weight: 500; } .says button { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 0; background: none; color: #fff; cursor: pointer; }
.group { padding: 4px 14px; } .net { display: flex; align-items: center; gap: 13px; min-height: 68px; line-height: 1.35; } .net b, .net .soft { display: block; } .net .soft { font-size: .93em; } .net .btn { min-height: 44px; } .round { width: 44px; padding: 0 !important; border-radius: 14px !important; background: #E3EBFF !important; color: #1237C4 !important; border: 0 !important; box-shadow: none !important; } .soon .net + .net { border-top: 1px solid #E3EBFF; }
.one { display: flex; align-items: center; gap: 10px; border-top: 1px solid #E3EBFF; } .name { flex: 1; min-width: 0; min-height: 66px; padding: 8px 0; border: 0; background: none; color: inherit; display: flex; align-items: center; gap: 13px; font-size: inherit; text-align: left; cursor: pointer; } .name b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; } .name .tag { margin-top: 3px; padding: 1px 9px !important; font-size: 12.5px; }
.pic { flex: none; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #E3EBFF; color: #1237C4; font-size: 13px; font-weight: 700; } .one .switch { width: 58px; flex: none; justify-content: flex-end; } .wait { background: #FFF0BF !important; color: #5C4300 !important; }
.pick { width: 100%; min-height: 70px; padding: 10px 14px; border: 1px solid #D5DFFA; border-radius: 16px; background: #fff; color: inherit; display: flex; align-items: center; gap: 13px; font-size: inherit; line-height: 1.4; text-align: left; cursor: pointer; } .pick:disabled { opacity: .55; cursor: default; } .pick b, .pick .soft { display: block; } .pick .soft { font-size: .93em; } .ic { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 15px; } .a { background: #DCE6FF; color: #1237C4; }
.sample { padding-top: 4px; } .sample .label { margin-bottom: 2px; } .sample p { margin: 0 0 10px; font-size: .93em; } .put { display: flex; gap: 8px; } .lead { display: flex; align-items: center; gap: 13px; line-height: 1.45; } .brand { display: flex; align-items: center; gap: 12px; } .cut { color: #B4122E !important; }
</style>
