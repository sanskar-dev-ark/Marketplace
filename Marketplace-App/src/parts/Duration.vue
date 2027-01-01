<template><div><Seg v-if="LENGTHS.some(([x]) => x >= min && x <= max)" :model-value="value" label="Duration" :options="LENGTHS.filter(([x]) => x >= min && x <= max)" class="each" @update:model-value="$emit('set', $event)" /><Slide label="Custom" :value="value" :min="min" :max="max" unit=" s" style="margin-top: 14px" @set="$emit('set', $event)" /></div></template>

<script setup>
// How long a video lasts: the usual lengths, or any other.
import { LENGTHS } from '../create'
import { LEAST, MOST } from '../script'
import Seg from './Seg.vue'
import Slide from './Slide.vue'
defineProps({ value: Number, min: { type: Number, default: LEAST }, max: { type: Number, default: MOST } })
defineEmits(['set'])
</script>

<style scoped>.each { display: flex; } .each :deep(button) { flex: 1; }</style>
