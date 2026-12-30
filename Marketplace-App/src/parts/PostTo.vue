<template>
	<div>
		<div class="head" style="margin-top: 0; margin-bottom: 8px"><h2>Post to</h2><button v-if="mine.length > 1" type="button" class="btn quiet blue" style="min-height: 44px; padding: 0 4px" @click="all">{{ every ? 'Clear' : 'Choose all' }}</button></div>
		<div class="card" style="border-radius: 12px">
			<div v-for="x in rows" :key="x.id" class="net">
				<button type="button" role="checkbox" :aria-checked="has(x)" :aria-label="`${x.name}, ${NAMES[x.n]}`" :disabled="!x.on && !has(x)" @click="toggle(x.id)"><span class="box" :class="{ on: has(x) }"><Icon v-if="has(x)" name="check" :size="13" bold /></span><Net :n="x.n" :size="30" /><span class="grow">{{ x.name }}<small :class="{ bad: !x.on }">{{ noteOf(x) }}</small></span></button>
				<a v-if="!x.on" href="/accounts" class="btn">{{ x.gone ? 'Connect' : 'Sign in' }}</a>
			</div>
			<div v-for="x in empty" :key="x.n" class="net"><span class="off"><Net :n="x.n" :size="30" /><span class="grow">{{ x.name }}<small>{{ x.half ? 'Choose a page to finish' : 'Not connected' }}</small></span></span><a v-if="can('accounts')" href="/accounts" class="btn">{{ x.half ? 'Finish' : 'Connect' }}</a></div>
		</div>
		<a v-if="can('accounts')" href="/accounts" class="btn quiet blue" style="padding: 0 4px; margin-top: 4px"><Icon name="plus" :size="16" />Manage accounts</a>
	</div>
</template>

<script setup>
// Every account of this brand, one row each. An account that was chosen before and is gone stays in the list until it is taken off.
import { computed } from 'vue'
import { NAMES, accountOf, mine, netsOf, networks } from '../accounts'
import { draft, put, toggle } from '../editor'
import { can } from '../store'
import Icon from './Icon.vue'
import Net from './Net.vue'
const to = computed(() => draft.value.to ?? [])
const has = (x) => to.value.includes(x.id)
const ORDER = ['fb', 'ig', 'li', 'g']
const rows = computed(() => [...mine.value, ...to.value.filter((id) => !mine.value.some((a) => a.id === id)).map(accountOf)].sort((a, b) => ORDER.indexOf(a.n) - ORDER.indexOf(b.n) || !!b.live - !!a.live))
const empty = computed(() => networks.value.filter((x) => !rows.value.some((a) => a.n === x.n)))
const noteOf = (x) => (x.gone ? 'Not connected' : x.again ? 'Signed out' : `${NAMES[x.n]}${x.live ? '' : x.real ? ', not sending yet' : ', sample'}`)
const ready = computed(() => mine.value.filter((a) => a.on).map((a) => a.id))
const every = computed(() => ready.value.length > 0 && ready.value.every((id) => to.value.includes(id)))
const all = () => { const ids = every.value ? [] : ready.value; put({ to: ids, nets: netsOf(ids) }) }
</script>

<style scoped>
.net { display: flex; align-items: center; min-height: 60px; padding-right: 14px; } .net + .net { border-top: 1px solid #E3E4E9; } .net button, .off { flex: 1; min-width: 0; min-height: 60px; padding: 0 0 0 14px; border: 0; background: none; color: #101114; display: flex; align-items: center; gap: 12px; font-size: inherit; font-weight: 500; line-height: 1.35; text-align: left; } .net button { cursor: pointer; } .net button:disabled { cursor: default; } .off { padding-left: 46px; }
.grow { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } small { display: block; font-weight: 400; font-size: 13px; color: #5A5E69; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } small.bad { color: #B42318; } .box { flex: none; width: 20px; height: 20px; box-sizing: border-box; border: 1.5px solid #8E929D; border-radius: 6px; color: #fff; display: flex; align-items: center; justify-content: center; } .box.on { background: #2152F3; border-color: #2152F3; } button:disabled .box { opacity: .4; }
.net .btn { min-height: 38px; flex: none; margin-left: 10px; padding: 0 14px; }
</style>
