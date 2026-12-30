<template><div><label class="line" :for="id">{{ label }}<span class="soft">{{ shown }}</span></label><input :id="id" type="range" :min="min" :max="max" :step="step" :value="value" @input="$emit('set', +$event.target.value)"></div></template>

<script setup>
// One amount with its name: transparency, shadow, size.
import { computed, useId } from 'vue'
const props = defineProps({ label: String, value: Number, min: { type: Number, default: 0 }, max: { type: Number, default: 100 }, step: { type: Number, default: 1 }, unit: { type: String, default: '%' } })
defineEmits(['set'])
const id = useId()
const shown = computed(() => `${Math.round(props.value * 10) / 10}${props.unit}`)
</script>

<style scoped>.line { display: flex; justify-content: space-between; margin-bottom: 4px; font-weight: 500; font-size: 14px; } .soft { font-weight: 400; font-variant-numeric: tabular-nums; }</style>
