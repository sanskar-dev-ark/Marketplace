<template>
	<Web title="Partner apps"><template #top><button type="button" class="btn main end" @click="add = true"><Icon name="plus" :size="16" />Add app</button></template>
		<div class="both"><main><SampleNote what="apps">On the server, apps and their keys are made with the server’s own command for now. What you change here stays on this device.</SampleNote>
			<div class="card" style="overflow-x: auto; margin-top: 16px"><table><thead><tr><th scope="col">App</th><th scope="col">Users</th><th scope="col">Keys</th><th scope="col">AI used</th><th scope="col">Status</th></tr></thead><tbody><tr v-for="a in adm.apps" :key="a.id" :class="{ on: a.id === sel }" @click="sel = a.id"><th scope="row"><button type="button" :aria-pressed="a.id === sel"><BrandMark :brand="markOfApp(a)" :size="36" /><span><b>{{ a.n }}</b><span class="soft" style="display: block">{{ lastUsed(a) }}</span></span></button></th><td style="min-width: 130px">{{ a.users.toLocaleString('en-IN') }}{{ a.max == null ? '' : ` of ${a.max.toLocaleString('en-IN')}` }}<Bar v-if="a.max != null" :p="share(a.users, a.max)" style="margin-top: 6px" /></td><td>{{ live(a).length }}</td><td>{{ share(a.used, a.lim) }}%</td><td><span class="tag" :class="a.st === 'Active' ? 'done' : 'err'">{{ a.st }}</span></td></tr></tbody></table><p v-if="!adm.apps.length" class="none">Add an app, and its users can come in without a second login.</p></div></main>
			<aside v-if="open" :key="open.id" aria-label="App details"><AppCard :a="open" @gone="sel = adm.apps[0]?.id ?? ''" /></aside></div>
		<AddApp v-if="add" @close="(id) => { add = false; if (id) sel = id }" />
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { adm } from '../admin'
import { appOf, lastUsed, live, markOfApp, share } from '../apps'
import AddApp from '../parts/AddApp.vue'
import AppCard from '../parts/AppCard.vue'
import Bar from '../parts/Bar.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import SampleNote from '../parts/SampleNote.vue'
import Web from '../parts/Web.vue'
const add = ref(false), sel = ref(useRoute().query.id ?? adm.apps[0]?.id ?? '')
const open = computed(() => appOf(sel.value))
</script>

<style scoped>
.both { flex: 1; display: flex; flex-wrap: wrap; } main { flex: 1 1 560px; min-width: 0; padding: 20px clamp(16px, 2.5vw, 28px) 40px; box-sizing: border-box; } aside { flex: 0 1 400px; min-width: 320px; box-sizing: border-box; background: #fff; border-left: 1px solid #E3E4E9; padding: 22px 20px 32px; }
table { width: 100%; min-width: 560px; border-collapse: collapse; font-size: 14px; } th, td { padding: 12px; border-bottom: 1px solid #E3E4E9; text-align: left; font-weight: 400; } thead th { font-weight: 500; color: #5A5E69; } tbody tr { cursor: pointer; } tr.on { background: #F3F6FF; } tbody tr:last-child > * { border-bottom: 0; } th button { display: flex; align-items: center; gap: 12px; padding: 0; border: 0; background: none; color: inherit; font-size: 14px; line-height: 1.4; text-align: left; cursor: pointer; } b { font-weight: 500; }
</style>
