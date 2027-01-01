<template><p v-if="show" class="soft tip"><slot /></p></template>

<script setup>
// Says how something works the first time a page is opened on this device, and not again.
const props = defineProps({ id: { type: String, required: true } })
let show = true
try { const key = 'tip-' + props.id; show = !localStorage.getItem(key); localStorage.setItem(key, '1') } catch { /* storage is off: the tip stays */ }
</script>

<style scoped>.tip { margin: 12px 0 0; font-size: 14px; }</style>
