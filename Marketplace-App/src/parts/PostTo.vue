<template>
	<div>
		<div class="head" style="margin-top: 0; margin-bottom: 8px"><h2>Post to</h2></div>
		<div class="card" style="border-radius: 12px">
			<div v-for="x in networks" :key="x.n" class="net">
				<button type="button" role="checkbox" :aria-checked="on(x)" :aria-label="x.name" :disabled="!x.on && !on(x)" @click="toggle(x.n)"><span class="box" :class="{ on: on(x) }"><Icon v-if="on(x)" name="check" :size="13" bold /></span><Net :n="x.n" :size="30" /><span class="grow">{{ x.name }}<small :class="{ bad: x.again || (on(x) && !x.on) }">{{ x.on ? x.account || 'Connected' : x.again ? 'Signed out' : x.half ? 'Choose a page to finish' : 'Not connected' }}</small></span></button>
				<a v-if="!x.on" href="/accounts" class="btn">{{ x.again ? 'Sign in' : x.half ? 'Finish' : 'Connect' }}</a>
			</div>
		</div>
		<a href="/accounts" class="btn quiet blue" style="padding: 0 4px; margin-top: 4px"><Icon name="plus" :size="16" />Manage accounts</a>
	</div>
</template>

<script setup>
import { draft, networks, toggle } from '../editor'
import Icon from './Icon.vue'
import Net from './Net.vue'
const on = (x) => !!draft.value.nets?.includes(x.n)
</script>

<style scoped>
.net { display: flex; align-items: center; min-height: 60px; padding-right: 14px; } .net + .net { border-top: 1px solid #E3E4E9; } .net button { flex: 1; min-width: 0; min-height: 60px; padding: 0 0 0 14px; border: 0; background: none; color: #101114; display: flex; align-items: center; gap: 12px; font-size: inherit; font-weight: 500; line-height: 1.35; text-align: left; cursor: pointer; } .net button:disabled { cursor: default; }
small { display: block; font-weight: 400; font-size: 13px; color: #5A5E69; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } small.bad { color: #B42318; } .box { flex: none; width: 20px; height: 20px; box-sizing: border-box; border: 1.5px solid #8E929D; border-radius: 6px; color: #fff; display: flex; align-items: center; justify-content: center; } .box.on { background: #2152F3; border-color: #2152F3; } button:disabled .box { opacity: .4; }
.net .btn { min-height: 38px; }
</style>
