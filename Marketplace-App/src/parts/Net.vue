<template>
	<svg role="img" :aria-label="NETWORK[n]" :width="size" :height="size" viewBox="0 0 24 24" style="flex: none">
		<rect width="24" height="24" rx="7" :fill="COLOR[n]" />
		<path v-if="n === 'fb'" d="M13.2 20v-7h2.5l.4-3h-2.900V8.200c0-.9.3-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
		<g v-else-if="n === 'ig'" fill="none" stroke="#fff" stroke-width="1.8"><rect x="5.5" y="5.5" width="13" height="13" rx="4" /><circle cx="12" cy="12" r="3" /><circle cx="15.7" cy="8.3" r="1" fill="#fff" stroke="none" /></g>
		<text v-else x="12" y="17" text-anchor="middle" :font-size="n === 'g' ? 15 : 13" font-weight="800" fill="#fff" font-family="Geist, sans-serif">{{ n === 'g' ? 'G' : 'in' }}</text>
	</svg>
</template>

<script setup>
import { NETWORK } from '../store'
defineProps({ n: { type: String, required: true }, size: { type: Number, default: 20 } })
const COLOR = { fb: '#1877F2', ig: '#D62976', li: '#0A66C2', g: '#1E8E3E' }
</script>
