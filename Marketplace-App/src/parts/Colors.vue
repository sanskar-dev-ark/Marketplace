<template>
	<div class="row"><label v-for="(name, i) in ['Back', 'Text', 'Accent']" :key="name"><input type="color" :aria-label="`${name} colour`" :value="value[i]" @input="$emit('change', value.map((c, k) => (k === i ? $event.target.value : c)))"><i :style="{ background: value[i] }" /><span>{{ name }}<small>{{ value[i].toUpperCase() }}</small></span></label></div>
</template>

<script setup>
// Three colours of one's own: background, text and accent.
defineProps({ value: { type: Array, required: true } })
defineEmits(['change'])
</script>

<style scoped>
.row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } label { position: relative; min-width: 0; display: flex; align-items: center; gap: 9px; padding: 7px 8px; border: 1px solid #D3D6DE; border-radius: 10px; line-height: 1.25; font-size: 13px; font-weight: 500; cursor: pointer; }
input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; } i { flex: none; width: 28px; height: 28px; border-radius: 7px; box-shadow: inset 0 0 0 1px rgba(16,17,20,.15); } small { display: block; font-weight: 400; font-size: 12px; color: #5A5E69; } label:has(:focus-visible) { outline: 2px solid #2152F3; outline-offset: 2px; }
</style>
