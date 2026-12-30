<template>
	<div class="cards"><article v-for="(p, k) in adm.plans" :key="p.id" class="card pop" :class="{ now: p.id === myPlan.id }" :style="{ '--k': k }" :aria-label="p.n">
		<div class="top-line"><h3>{{ p.n }}</h3><span v-if="p.id === myPlan.id" class="tag done"><Icon name="check" :size="13" bold />Your plan</span></div>
		<div class="price"><b>{{ price(p) }}</b><span v-if="p.price" class="soft">a month</span></div>
		<ul><li v-for="(x, id) in LIMITS" :key="id"><Icon name="check" :size="17" bold />{{ amount(p[id], id) }}</li></ul>
		<button v-if="p.id !== myPlan.id" type="button" class="btn all" :class="{ main: p.price > myPlan.price }" @click="choose(p)">{{ p.price > myPlan.price ? `Upgrade to ${p.n}` : `Change to ${p.n}` }}</button>
	</article></div>
</template>

<script setup>
import { adm } from '../admin'
import { LIMITS, amount, choose, myPlan, price } from '../plans'
import Icon from './Icon.vue'
</script>

<style scoped>
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(204px, 100%), 1fr)); gap: 16px; } article { display: flex; flex-direction: column; padding: 20px 18px 18px; } .now { box-shadow: 0 0 0 2.5px #2152F3, 0 10px 26px -14px rgba(18,55,196,.28) !important; } .top-line { display: flex; align-items: center; justify-content: space-between; min-height: 30px; } h3 { margin: 0; font: 700 20px 'Bricolage Grotesque', 'Geist', sans-serif; letter-spacing: -.02em; }
.price { display: flex; align-items: baseline; gap: 7px; margin: 4px 0 14px; } .price b { font: 700 34px/1.2 'Bricolage Grotesque', 'Geist', sans-serif; letter-spacing: -.035em; } ul { flex: 1; margin: 0 0 18px; padding: 0; list-style: none; display: grid; align-content: start; gap: 10px; } li { display: flex; align-items: center; gap: 10px; line-height: 1.35; } li svg { color: #2152F3; }
</style>
