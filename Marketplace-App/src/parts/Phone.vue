<template>
	<div class="u q">
		<header class="top"><slot name="head"><a v-if="back" :href="back" class="back" aria-label="Back"><Icon name="back" :size="24" /></a><h1 :class="{ big: !back }">{{ title }}</h1></slot><slot name="top" /></header>
		<main><slot /></main>
		<div v-if="$slots.foot" class="foot"><slot name="foot" /></div><TabBar v-else />
		<Plan v-if="plan.open" />
	</div>
</template>

<script setup>
import { plan } from '../drafts'
import Icon from './Icon.vue'
import Plan from './Plan.vue'
import TabBar from './TabBar.vue'
defineProps({ title: String, back: String })
</script>
