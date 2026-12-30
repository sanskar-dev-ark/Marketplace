<template>
	<div class="seg" role="group" :aria-label="label" :style="{ '--n': options.length, '--i': Math.max(0, options.findIndex(([v]) => v === modelValue)) }"><button v-for="[value, text] in options" :key="value" type="button" :aria-pressed="modelValue === value" @click="$emit('update:modelValue', value)">{{ text }}</button></div>
</template>

<script setup>
// One choice out of a few: options are [value, text] pairs.
defineProps({ modelValue: [String, Number], options: Array, label: String })
defineEmits(['update:modelValue'])
</script>
