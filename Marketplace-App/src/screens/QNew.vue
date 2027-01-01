<template>
	<Phone title="Create">
		<template #hero><Seg v-model="s.type" label="Kind of post" :options="KINDS" class="kinds" /></template>
		<CreateBox phone />
	</Phone>
</template>

<script setup>
import { s } from '../create'
import CreateBox from '../parts/CreateBox.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
const KINDS = [['pic', 'Picture'], ['video', 'Video']]
</script>

<style scoped>.kinds { display: flex; } .kinds :deep(button) { flex: 1; min-height: 38px; padding: 0 4px; font-size: 14px; }</style>
