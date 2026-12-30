<template>
	<div class="app">
		<div class="lead"><BrandMark :brand="markOfApp(a)" :size="56" /><span class="grow"><b>{{ a.n }}</b><span class="soft">{{ a.site.replace('https://', '') }}</span></span><span class="tag" :class="a.st === 'Active' ? 'done' : 'err'">{{ a.st }}</span></div>
		<p v-if="a.st === 'Blocked'" class="warn">Its keys do not work, and its users cannot open Marketplace.</p>
		<Seg v-model="tab" label="About this app" :options="[['is', 'Details'], ['keys', 'Keys'], ['max', 'Limits']]" />

		<form v-if="tab === 'is'" class="stack" style="gap: 16px" @submit.prevent="save">
			<div><label class="label" :for="id + 'n'">App name</label><input :id="id + 'n'" v-model="f.n" class="field" maxlength="30"></div>
			<div><label class="label" :for="id + 's'">Website</label><input :id="id + 's'" v-model="f.site" class="field" inputmode="url" autocapitalize="off" maxlength="200" placeholder="https://"></div>
			<div><label class="label" :for="id + 'b'">“Back to the app” opens</label><input :id="id + 'b'" v-model="f.back" class="field" inputmode="url" autocapitalize="off" maxlength="200" placeholder="https://" :aria-describedby="id + 'h'"><p :id="id + 'h'" class="soft help">Only this address is ever used to send people back.</p></div>
			<div class="two"><div><span class="label">Logo</span><label class="btn"><Icon name="upload" />{{ a.logo ? 'Replace' : 'Upload' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Upload the logo" @change="logo"></label></div><div><label class="label" :for="id + 'c'">Colour</label><span class="dye"><i :style="{ background: f.color }" />{{ f.color.toUpperCase() }}<input :id="id + 'c'" v-model="f.color" type="color"></span></div></div>
			<p v-if="error" role="alert" class="bad" style="margin: 0">{{ error }}</p>
			<button class="btn main" :disabled="!dirty">Save changes</button>
			<div class="how"><b>How its users come in</b><ol><li>A person presses “Marketplace” in {{ a.n }}.</li><li>Its server asks ours for a one-time code, with the key.</li><li>The person is sent here with that code, and is in without a login.</li></ol><div class="tries"><a :href="`/open?app=${a.id}&code=sample`" class="btn">Try the entry</a><a :href="`/open?app=${a.id}&code=expired`" class="btn quiet blue">With an expired link</a></div></div>
		</form>

		<div v-else-if="tab === 'keys'" class="stack" style="gap: 14px">
			<div v-if="made" class="made" role="status"><b>Copy this key now</b><span>It is shown only once. Give it to the people who run {{ a.n }}, in a safe way.</span><code>{{ made }}</code><button type="button" class="btn main" @click="copyKey"><Icon :name="copied ? 'check' : 'copy'" />{{ copied ? 'Copied' : 'Copy key' }}</button><button type="button" class="btn quiet" @click="made = ''">I have saved it</button><span class="soft">A sample key. It does not open the real server.</span></div>
			<form v-else-if="adding" class="new" @submit.prevent="make"><h3>New key</h3>
				<div><label class="label" :for="id + 'k'">What is it for?</label><input :id="id + 'k'" v-model="k.n" class="field" maxlength="40" placeholder="Live server"></div>
				<div><label class="label" :for="id + 'i'">Server addresses that may use it</label><textarea :id="id + 'i'" v-model="k.ips" class="field" rows="2" placeholder="203.0.113.24" autocapitalize="off" spellcheck="false" /><p class="soft help">One on each line. Empty means any server, which is less safe.</p></div>
				<button type="button" role="switch" class="switch" :aria-checked="k.admin" @click="k.admin = !k.admin"><span>May act as an admin<small class="soft">For example, to add templates</small></span></button>
				<p v-if="error" role="alert" class="bad" style="margin: 0">{{ error }}</p>
				<div class="tries"><button class="btn main grow">Make the key</button><button type="button" class="btn quiet" @click="adding = false; error = ''">Cancel</button></div></form>
			<button v-else type="button" class="btn main" @click="start"><Icon name="plus" bold />New key</button>
			<div v-for="x in a.keys" :key="x.id" class="key" :class="{ off: x.off }"><span class="ic"><Icon name="lock" :size="20" /></span><div class="grow"><b>{{ x.n }}</b><span class="soft">Ends in {{ x.end }} · made {{ shortDay(isoDay(new Date(x.made))) }}</span><span class="soft">{{ x.off ? 'Cancelled' : x.last ? `Last used ${when(x.last)}` : 'Not used yet' }}</span><span v-if="!x.off" class="soft">{{ x.ips.length ? `From ${x.ips.join(', ')}` : 'From any server' }}</span><span v-if="x.admin && !x.off" class="tag wait">May act as admin</span></div><button v-if="!x.off" type="button" class="btn quiet cut" :aria-label="`Cancel the key ${x.n}`" @click="cancelKey(a, x)">Cancel</button></div>
			<p v-if="!a.keys.length" class="soft" style="margin: 0">No keys yet. {{ a.n }} needs one to bring its users in.</p>
		</div>

		<div v-else class="stack" style="gap: 16px">
			<div><div class="line"><b><Num :v="a.users.toLocaleString('en-IN')" /></b><span class="soft">{{ a.max == null ? 'users, no limit' : `of ${a.max.toLocaleString('en-IN')} users` }}</span></div><Bar v-if="a.max != null" :p="share(a.users, a.max)" /></div>
			<div><label class="label" :for="id + 'm'">Most users it may bring</label><input :id="id + 'm'" class="field" type="number" inputmode="numeric" min="0" max="1000000" placeholder="No limit" :value="a.max" @change="number('max', $event.target.value, true)"></div>
			<div><div class="line"><b><Num :v="a.used.toLocaleString('en-IN')" /></b><span class="soft">of {{ a.lim.toLocaleString('en-IN') }} AI designs this month</span></div><Bar :p="share(a.used, a.lim)" /></div>
			<div><label class="label" :for="id + 'a'">AI designs each month</label><input :id="id + 'a'" class="field" type="number" inputmode="numeric" min="0" max="10000000" :value="a.lim" @change="number('lim', $event.target.value)"></div>
			<div v-for="[key, name] in [['tm', 'Text model'], ['im', 'Picture model']]" :key="key"><label class="label" :for="id + key">{{ name }}</label><select :id="id + key" class="field" :value="a[key]" @change="saveApp(a, { [key]: $event.target.value })"><option v-for="m in MODELS[key]" :key="m">{{ m }}</option></select></div>
		</div>

		<div class="acts"><button type="button" class="btn grow" :class="{ cut: a.st === 'Active' }" @click="blockApp(a)"><Icon :name="a.st === 'Active' ? 'lock' : 'check'" />{{ a.st === 'Active' ? 'Block app' : 'Unblock app' }}</button><button type="button" class="btn quiet cut" @click="gone">Remove</button></div>
	</div>
</template>

<script setup>
// One partner app: what it is, its keys and its limits. Shared by the web and phone pages.
import { computed, onBeforeUnmount, reactive, ref, useId, watch } from 'vue'
import { oops, say } from '../actions'
import { MODELS, blockApp, cancelKey, cleanUrl, dropApp, ipsOf, isIp, makeKey, markOfApp, saveApp, share, when } from '../apps'
import { adm } from '../admin'
import { readLogo } from '../images'
import { isoDay, shortDay } from '../store'
import Bar from './Bar.vue'
import BrandMark from './BrandMark.vue'
import Icon from './Icon.vue'
import Seg from './Seg.vue'
const props = defineProps({ a: { type: Object, required: true } })
const emit = defineEmits(['gone'])
const id = useId()
const tab = ref('is'), error = ref(''), adding = ref(false), made = ref(''), copied = ref(false)
const f = reactive({ n: '', site: '', back: '', color: '' }), k = reactive({ n: '', ips: '', admin: false })
const fill = () => Object.assign(f, { n: props.a.n, site: props.a.site, back: props.a.back, color: props.a.color })
watch(() => [props.a.n, props.a.site, props.a.back, props.a.color], fill, { immediate: true })
watch(tab, () => { error.value = ''; adding.value = false; made.value = '' })
onBeforeUnmount(() => { made.value = '' })
const dirty = computed(() => ['n', 'site', 'back', 'color'].some((x) => f[x].trim() !== props.a[x]))
function save() {
	const n = f.n.trim(), site = cleanUrl(f.site), back = cleanUrl(f.back)
	error.value = !n ? 'Add the name of the app' : adm.apps.some((x) => x.id !== props.a.id && x.n.toLowerCase() === n.toLowerCase()) ? 'There is already an app with this name' : !site ? 'Enter the website as a full address, starting with https://' : !back ? 'Enter where “Back” opens, starting with https://' : ''
	if (error.value) return
	saveApp(props.a, { n, site, back, color: f.color })
	fill()
}
async function logo(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { saveApp(props.a, { logo: await readLogo(file) }, `changed the logo of ${props.a.n}`) } catch (e) { oops(e) } }
const start = () => { Object.assign(k, { n: '', ips: '', admin: false }); error.value = ''; adding.value = true }
function make() {
	const ips = ipsOf(k.ips), odd = ips.find((x) => !isIp(x))
	error.value = !k.n.trim() ? 'Say what the key is for' : odd ? `${odd} is not a server address` : ''
	if (error.value) return
	made.value = makeKey(props.a, { n: k.n.trim(), ips, admin: k.admin })
	adding.value = copied.value = false
}
async function copyKey() { try { await navigator.clipboard.writeText(made.value); copied.value = true } catch { say('Copying is not allowed here. Select the key and copy it yourself.', null, true) } }
const number = (what, text, open) => saveApp(props.a, { [what]: text.trim() === '' && open ? null : Math.max(0, Math.min(1e7, Math.round(+text) || 0)) }, `changed a limit of ${props.a.n}`)
const gone = async () => { if (await dropApp(props.a)) emit('gone') }
</script>

<style scoped>
.app { display: flex; flex-direction: column; gap: 18px; } b { font-weight: 600; } .lead { display: flex; align-items: center; gap: 14px; line-height: 1.35; } .lead b { display: block; font: 700 20px/1.25 'Bricolage Grotesque', 'Geist', sans-serif; letter-spacing: -.02em; } .lead .soft { display: block; font-size: 14px; overflow-wrap: anywhere; } .help { margin: 6px 0 0; font-size: 14px; } .warn { margin: 0; padding: 11px 14px; border-radius: 14px; background: #FEECEA; color: #9C1238; font-size: 14px; font-weight: 500; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .two .btn { width: 100%; } .dye { position: relative; display: flex; align-items: center; gap: 10px; min-height: 48px; box-sizing: border-box; padding: 0 12px; border: 1px solid #D5DFFA; border-radius: 14px; font-size: 14px; } .dye i { width: 24px; height: 24px; border-radius: 8px; } .dye input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; } .dye:focus-within { outline: 2px solid #2152F3; outline-offset: 2px; }
.how { padding: 15px 16px; border-radius: 18px; background: #F1F5FF; font-size: 15px; } ol { margin: 8px 0 14px; padding-left: 20px; display: grid; gap: 6px; line-height: 1.45; } .tries { display: flex; flex-wrap: wrap; gap: 6px; } .tries .btn { min-height: 44px; }
.made { display: grid; gap: 10px; padding: 16px; border-radius: 18px; background: #E4F8EE; line-height: 1.45; } .made b { font-size: 17px; } .made code { padding: 12px 14px; border-radius: 12px; background: #fff; font: 500 14px/1.5 ui-monospace, 'SF Mono', Menlo, monospace; overflow-wrap: anywhere; user-select: all; } .made .soft { font-size: 13.5px; color: #3E5A4E; }
.new { display: grid; gap: 14px; padding: 16px; border-radius: 18px; background: #F1F5FF; } h3 { margin: 0; font-size: 17px; font-weight: 600; } textarea { resize: vertical; } .switch small { display: block; font-weight: 400; font-size: 14px; }
.key { display: flex; align-items: flex-start; gap: 13px; padding: 14px 0; border-top: 1px solid #E3EBFF; line-height: 1.4; } .key b, .key .soft { display: block; } .key .soft { font-size: 14px; overflow-wrap: anywhere; } .key .tag { margin-top: 6px; } .key .btn { min-height: 44px; padding: 0 6px; } .off b, .off .ic { opacity: .55; } .off b { text-decoration: line-through; } .ic { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 15px; background: #DCE6FF; color: #1237C4; } .wait { background: #FFF0BF !important; color: #5C4300 !important; }
.line { display: flex; align-items: baseline; gap: 7px; margin-bottom: 9px; } .line b { font: 700 24px/1.1 'Bricolage Grotesque', 'Geist', sans-serif; letter-spacing: -.03em; } .acts { display: flex; gap: 8px; padding-top: 14px; border-top: 1px solid #E3EBFF; } .cut { color: #B4122E !important; }
</style>
