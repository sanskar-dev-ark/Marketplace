<template>
	<Phone title="Plan" back="/menu">
		<template #hero><div class="top-of"><span class="soft">You are on</span><p>{{ myPlan.n }}</p><span class="soft">{{ myPlan.price ? `${price(myPlan)} a month, sample price` : 'No charge' }}</span></div></template>
		<section class="card" style="padding: 4px 14px" aria-label="What you have used"><Meters /></section>
		<div class="head" style="margin-bottom: 10px"><h2>All plans</h2></div>
		<PlanCards /><p class="soft" style="font-size: 15px">Sample: plans and prices are set in the admin panel, and no payment is taken yet.</p>
	</Phone>
</template>

<script setup>
import { loadOnce } from '../accounts'
import { myPlan, price } from '../plans'
import Meters from '../parts/Meters.vue'
import Phone from '../parts/Phone.vue'
import PlanCards from '../parts/PlanCards.vue'
loadOnce()
</script>

<style scoped>.top-of p { margin: 0; font: 700 40px/1.1 var(--display); letter-spacing: -.04em; } .top-of { font-size: 16px; }</style>
