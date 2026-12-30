<template>
	<Phone title="Plans" back="/admin/more">
		<template #top><button type="button" class="btn main icon" aria-label="Add a plan" @click="sel = addPlan()"><Icon name="plus" :size="22" bold /></button></template>
		<template #hero><p style="margin: 0; font: 700 28px/1.15 var(--display); letter-spacing: -.03em">{{ paying }} of {{ adm.users.length }} businesses are on a paid plan</p></template>
		<SampleNote what="plans" />
		<FirstPlan style="margin: 14px 0" />
		<div class="rows"><button v-for="(p, k) in adm.plans" :key="p.id" type="button" class="card pop" :style="{ '--k': k }" @click="sel = p.id"><span class="line"><b>{{ p.n }}</b><span class="grow soft">{{ price(p) }}{{ p.price ? ' a month' : '' }}</span><span class="tag">{{ on(p) }} user{{ on(p) === 1 ? '' : 's' }}</span></span><span class="has"><span v-for="(x, id) in LIMITS" :key="id"><Icon :name="x.icon" :size="16" />{{ p[id] == null ? 'Any' : p[id].toLocaleString('en-IN') }}<small>{{ p[id] === 1 ? x.one : x.more }}</small></span></span></button></div>
		<Transition name="rise"><Box v-if="open" :title="`${open.n} plan`" @close="sel = ''"><PlanForm :key="open.id" :p="open" @gone="sel = ''" @saved="sel = ''" /></Box></Transition>
	</Phone>
</template>

<script setup>
import { computed, ref } from 'vue'
import { adm } from '../admin'
import { addPlan, on } from '../people'
import { LIMITS, planOf, price } from '../plans'
import Box from '../parts/Box.vue'
import FirstPlan from '../parts/FirstPlan.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import PlanForm from '../parts/PlanForm.vue'
import SampleNote from '../parts/SampleNote.vue'
const sel = ref('')
const open = computed(() => adm.plans.find((p) => p.id === sel.value))
const paying = computed(() => adm.users.filter((u) => planOf(u).price > 0).length)
</script>

<style scoped>.rows { display: grid; gap: 12px; } .rows button { padding: 16px; color: inherit; font-size: 15px; text-align: left; cursor: pointer; } .line { display: flex; align-items: baseline; gap: 9px; } b { font: 700 21px/1.2 var(--display); letter-spacing: -.02em; } .has { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 9px 12px; margin-top: 14px; } .has > span { display: flex; align-items: center; gap: 7px; font-weight: 600; white-space: nowrap; } .has svg { color: #2152F3; } small { font-size: 14px; font-weight: 400; color: #55607E; }</style>
