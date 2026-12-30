<template>
	<div class="u w"><SideNav /><div class="page"><header class="top"><a v-if="back" :href="back" class="btn quiet icon" aria-label="Back" style="margin: 0 -8px 0 -10px"><Icon name="back" /></a><h1>{{ title }}</h1><slot name="top" /></header><slot /></div><Plan v-if="plan.open" /></div>
</template>

<script setup>
import { plan } from '../drafts'
import Icon from './Icon.vue'
import Plan from './Plan.vue'
import SideNav from './SideNav.vue'
defineProps({ title: String, back: String })
</script>
