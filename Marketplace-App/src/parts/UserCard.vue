<template>
	<div class="who">
		<div class="lead"><BrandMark :brand="markOf(u)" :size="56" /><span class="grow"><b>{{ u.n }}</b><span class="soft">{{ [u.person, u.type].filter(Boolean).join(', ') }}</span></span><span class="tag" :class="{ done: u.st === 'Active', err: u.st === 'Blocked' }">{{ u.st }}</span></div>
		<p v-if="u.st === 'Blocked'" class="warn">Sign-in is off and scheduled posts are paused.</p>
		<dl><div><dt>Came from</dt><dd><a v-if="app" :href="`/admin/apps?id=${app.id}`" class="blue"><BrandMark :brand="markOfApp(app)" :size="22" />{{ app.n }}</a><template v-else>Signed up here</template></dd></div><div v-if="u.nets.length"><dt>Posts to</dt><dd class="nets"><Net v-for="n in u.nets" :key="n" :n="n" :size="22" /></dd></div><div v-if="own.length"><dt>Brands</dt><dd class="nets"><a v-for="b in own" :key="b.id" :href="`/admin/brands?id=${b.id}`" :aria-label="b.name"><BrandMark :brand="b" :size="28" /></a></dd></div></dl>
		<div><label class="label" :for="id">Plan</label><select :id="id" class="field" :value="planOf(u).id" @change="setPlan(u, $event.target.value)"><option v-for="p in adm.plans" :key="p.id" :value="p.id">{{ p.n }}, {{ price(p) }}{{ p.price ? ' a month' : '' }}</option></select></div>
		<div class="lims"><div class="label" style="margin: 0">Used, and limits for this user only</div><div v-for="[k, name, n] in rows" :key="k" class="lim"><div class="grow"><div class="line"><span>{{ name }}</span><span class="soft">{{ n.toLocaleString('en-IN') }}{{ limitOf(u, k) == null ? ', no limit' : ` of ${limitOf(u, k).toLocaleString('en-IN')}` }}</span></div><Bar v-if="limitOf(u, k) != null" :p="Math.round((n / Math.max(1, limitOf(u, k))) * 100)" /></div><input class="field" type="number" inputmode="numeric" min="0" max="1000000" :aria-label="`Limit for ${name.toLowerCase()}, for this user only`" :placeholder="planOf(u)[k] ?? 'None'" :value="u.own?.[k]" @change="setLimit(u, k, $event.target.value)"></div><p class="soft help">Leave a box empty to use the plan’s own limit.</p></div>
		<div class="acts"><button v-if="u.st !== 'Invited'" type="button" class="btn grow" @click="block(u)"><Icon :name="u.st === 'Blocked' ? 'check' : 'lock'" />{{ u.st === 'Blocked' ? 'Unblock' : 'Block' }}</button><button v-if="u.id !== 'me'" type="button" class="btn grow red" @click="$emit('close'); drop(u)">{{ u.st === 'Invited' ? 'Cancel invitation' : 'Remove' }}</button></div>
	</div>
</template>

<script setup>
// One user of the sample list: where they came from, their plan and limits, and whether they may come in. Shared by the web and phone pages.
import { computed, useId } from 'vue'
import { adm, brandNamed, markOf } from '../admin'
import { appOf, markOfApp } from '../apps'
import { block, drop, setLimit, setPlan } from '../people'
import { limitOf, planOf, price } from '../plans'
import Bar from './Bar.vue'
import BrandMark from './BrandMark.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
const props = defineProps({ u: Object })
defineEmits(['close'])
const id = useId()
const app = computed(() => appOf(props.u.app))
const own = computed(() => props.u.brands.map(brandNamed).filter(Boolean))
const rows = computed(() => [['posts', 'Posts this month', props.u.posts], ['people', 'People in the team', props.u.team], ['ai', 'AI designs this month', props.u.ai]])
</script>

<style scoped>
.who { display: flex; flex-direction: column; gap: 18px; } .lead { display: flex; align-items: center; gap: 14px; line-height: 1.35; } .lead b { display: block; font: 700 20px/1.25 'Bricolage Grotesque', 'Geist', sans-serif; letter-spacing: -.02em; } .lead .soft { display: block; font-size: 14px; overflow-wrap: anywhere; } .warn { margin: 0; padding: 11px 14px; border-radius: 14px; background: #FEECEA; color: #9C1238; font-size: 14px; font-weight: 500; }
dl { margin: 0; } dl > div { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 46px; } dl > div + div { border-top: 1px solid #E3EBFF; } dt { color: #55607E; } dd { margin: 0; font-weight: 500; } dd > a { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; } .nets { display: flex; gap: 8px; }
.lims { display: grid; gap: 14px; } .lim { display: flex; align-items: center; gap: 14px; } .line { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 7px; font-size: 14px; } .lim .field { width: 84px; flex: none; padding-inline: 10px; text-align: right; } .lim .field::placeholder { color: #55607E; opacity: 1; } .help { margin: 0; font-size: 14px; } .acts { display: flex; gap: 10px; } .red { color: #B4122E !important; }
</style>
