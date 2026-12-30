<template>
	<div v-for="x in off" :key="x.n" role="status" class="note bad"><Net :n="x.n" :size="28" /><span class="grow"><b>{{ x.name }} needs you to sign in again.</b><template v-if="failed.length"> “{{ failed[0].title }}” did not go out there.</template></span><a href="/accounts" class="btn main">Sign in</a></div>
	<template v-if="!off.length"><div v-for="p in failed.slice(0, 2)" :key="p.id" role="status" class="note bad"><Design :d="p.design" square style="width: 36px; flex: none; border-radius: 7px" /><span class="grow"><b>“{{ p.title }}” did not go out.</b> {{ why(p) }}</span><button data-create type="button" class="btn main" @click="retry(p)">Try again</button></div></template>
	<div v-if="saving.failed" role="alert" class="note bad"><span class="grow"><b>This browser has no room left to keep your work.</b> Remove some photos to go on.</span></div>
</template>

<script setup>
// What needs the person's attention, at the top of the home page.
import { computed } from 'vue'
import { networks } from '../accounts'
import { retry } from '../actions'
import { posts, saving } from '../store'
import Design from './Design.vue'
import Net from './Net.vue'
const off = computed(() => networks.value.filter((x) => x.again))
const failed = computed(() => posts.value.filter((p) => p.status === 'err'))
const why = (p) => Object.values(p.results ?? {}).find((r) => r.message)?.message ?? ''
</script>

<style scoped>
.note { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 11px 12px 11px 16px; border: 1px solid #F3C9C4; border-radius: 14px; background: #FFF6F5; line-height: 1.4; } b { font-weight: 600; } .grow { flex: 1 1 200px !important; }
</style>
