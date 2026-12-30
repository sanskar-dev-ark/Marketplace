<template>
	<Phone title="Partner apps" back="/admin/more">
		<template #top><button type="button" class="btn main icon" aria-label="Add an app" @click="add = true"><Icon name="plus" :size="22" bold /></button></template>
		<template #hero><p style="margin: 0; font: 700 28px/1.15 var(--display); letter-spacing: -.03em">{{ people.toLocaleString('en-IN') }} people come in from {{ adm.apps.length }} app{{ adm.apps.length === 1 ? '' : 's' }}</p></template>
		<SampleNote what="apps">On the server, apps and their keys are made with the server’s own command for now. What you change here stays on this device.</SampleNote>
		<div class="rows"><button v-for="(a, k) in adm.apps" :key="a.id" type="button" class="card pop" :style="{ '--k': k }" @click="sel = a.id"><span class="line"><BrandMark :brand="markOfApp(a)" :size="50" /><span class="grow"><b>{{ a.n }}</b><span class="soft">{{ lastUsed(a) }}</span></span><span class="tag" :class="a.st === 'Active' ? 'done' : 'err'">{{ a.st }}</span></span><span class="use"><span class="soft">{{ a.users.toLocaleString('en-IN') }}{{ a.max == null ? '' : ` of ${a.max.toLocaleString('en-IN')}` }} users</span><Bar v-if="a.max != null" :p="share(a.users, a.max)" /></span></button></div>
		<p v-if="!adm.apps.length" class="none">Add an app, and its users can come in without a second login.</p>
		<Transition name="rise"><AddApp v-if="add" @close="(id) => { add = false; if (id) sel = id }" /></Transition>
		<Transition name="rise"><Box v-if="open" title="Partner app" @close="sel = ''"><AppCard :key="open.id" :a="open" @gone="sel = ''" /></Box></Transition>
	</Phone>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { adm } from '../admin'
import { appOf, lastUsed, markOfApp, share } from '../apps'
import AddApp from '../parts/AddApp.vue'
import AppCard from '../parts/AppCard.vue'
import Bar from '../parts/Bar.vue'
import Box from '../parts/Box.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import SampleNote from '../parts/SampleNote.vue'
const add = ref(false), sel = ref(useRoute().query.id ?? '')
const open = computed(() => appOf(sel.value))
const people = computed(() => adm.apps.reduce((n, a) => n + a.users, 0))
</script>

<style scoped>.rows { display: grid; gap: 12px; margin-top: 14px; } .rows button { padding: 14px; color: inherit; font-size: 15px; text-align: left; cursor: pointer; } .line { display: flex; align-items: center; gap: 13px; line-height: 1.35; } b { display: block; font-weight: 600; font-size: 17px; } .soft { font-size: 14px; } .use { display: grid; gap: 7px; margin-top: 13px; }</style>
