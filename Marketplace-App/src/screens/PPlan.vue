<template>
	<Web title="Plan"><template #top><span class="soft">You are on {{ myPlan.n }}</span></template>
		<main class="wide"><div class="two"><section class="card used" aria-label="What you have used"><h2 style="margin: 12px 0 2px">Used so far</h2><Meters /></section><section class="all" aria-label="All plans"><PlanCards /><SampleNote style="margin-top: 14px">Plans and prices are examples set in the admin panel, and no payment is taken yet.</SampleNote></section></div></main>
	</Web>
</template>

<script setup>
import { myPlan } from '../plans'
import Meters from '../parts/Meters.vue'
import PlanCards from '../parts/PlanCards.vue'
import Web from '../parts/Web.vue'
</script>

<style scoped>.two { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 24px; } .used { flex: 1 1 290px; padding: 6px 18px; } .all { flex: 3 1 560px; min-width: 0; }</style>
