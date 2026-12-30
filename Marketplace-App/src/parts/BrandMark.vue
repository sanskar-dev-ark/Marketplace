<template>
	<img v-if="brand.logo" :src="brand.logo" alt="" :width="size" :height="size" :style="{ flex: 'none', borderRadius: size * .22 + 'px', objectFit: 'contain', background: '#fff', boxShadow: 'inset 0 0 0 1px #E3E4E9' }">
	<svg v-else aria-hidden="true" :width="size" :height="size" viewBox="0 0 32 32" :style="{ flex: 'none', borderRadius: size * .22 + 'px' }"><rect width="32" height="32" :fill="brand.c[0]" /><text x="16" y="22" text-anchor="middle" font-size="17" :font-family="brand.f === 'serif' ? `'Instrument Serif', Georgia, serif` : 'Geist, Inter, sans-serif'" :fill="ink(brand.c[0])">{{ initials(brand.name) }}</text></svg>
</template>

<script setup>
// A brand's logo, or its initials on its main colour until there is one.
import { ink } from '../design'
import { initials } from '../store'
defineProps({ brand: { type: Object, required: true }, size: { type: Number, default: 32 } })
</script>
