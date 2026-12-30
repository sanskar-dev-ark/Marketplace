<template><span class="clip"><img v-if="clip.d.film" :src="clip.pic" alt=""><Design :d="clip.d" :label="clip.d.h || 'Clip'" /></span></template>

<script setup>
// A small picture of a clip: its design, over its film if it has one.
import Design from './Design.vue'
defineProps({ clip: { type: Object, required: true } })
</script>

<style scoped>.clip { position: relative; display: block; overflow: hidden; background: #1A1024; } img, .clip :deep(svg) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }</style>
