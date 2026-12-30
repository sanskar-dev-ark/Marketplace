<template>
	<div>
		<div class="head" style="margin-top: 0; margin-bottom: 8px"><h2>When</h2></div>
		<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
			<Seg :model-value="draft.when" label="When" :options="[['now', 'Now'], ['later', 'Schedule']]" @update:model-value="put({ when: $event })" />
			<div v-if="draft.when === 'later'" class="pair"><input class="field" type="date" aria-label="Day" :min="today" :max="addDays(today, 364)" :value="draft.day" @change="$event.target.value && put({ day: $event.target.value })"><input class="field" type="time" aria-label="Time" :value="draft.time" @change="$event.target.value && put({ time: $event.target.value })"></div>
		</div>
		<p v-if="draft.when === 'later' && !draft.planned" class="soft" style="margin: 10px 0 0; font-size: .93em">This is the next free day. Not sure yet? Save a draft and choose the day later.</p>
	</div>
</template>

<script setup>
import { draft, put } from '../editor'
import { addDays, today } from '../store'
import Seg from './Seg.vue'
</script>

<style scoped>
.pair { display: flex; gap: 10px; } .pair .field { width: auto; min-width: 0; } :global(.u.q .pair), :global(.u.q .pair + *) { width: 100%; } :global(.u.q .pair .field) { flex: 1; }
</style>
