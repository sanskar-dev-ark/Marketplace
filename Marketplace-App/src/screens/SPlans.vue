<template>
	<Web title="Plans"><template #top><button type="button" class="btn main end" @click="addPlan()"><Icon name="plus" :size="16" />Add plan</button></template>
		<main class="wide"><SampleNote what="plans" /><FirstPlan style="max-width: 520px" />
			<div class="cards"><section v-for="p in adm.plans" :key="p.id" class="card" :aria-label="p.n"><div class="line"><h2>{{ p.n }}</h2><span class="tag">{{ on(p) }} user{{ on(p) === 1 ? '' : 's' }}</span></div><div class="price"><b>{{ price(p) }}</b><span v-if="p.price" class="soft">a month</span></div><PlanForm :p="p" /></section></div></main>
	</Web>
</template>

<script setup>
import { adm } from '../admin'
import { addPlan, on } from '../people'
import { price } from '../plans'
import FirstPlan from '../parts/FirstPlan.vue'
import Icon from '../parts/Icon.vue'
import PlanForm from '../parts/PlanForm.vue'
import SampleNote from '../parts/SampleNote.vue'
import Web from '../parts/Web.vue'
</script>

<style scoped>.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 18px; align-items: start; } section { padding: 18px 20px 20px; } .line { display: flex; align-items: center; justify-content: space-between; } h2 { font: 700 20px 'Bricolage Grotesque', 'Geist', sans-serif !important; letter-spacing: -.02em; } .price { display: flex; align-items: baseline; gap: 7px; margin: 2px 0 16px; } .price b { font: 700 30px/1.2 'Bricolage Grotesque', 'Geist', sans-serif; letter-spacing: -.035em; }</style>
