<template><div role="img" :aria-label="`${n} out of 5 stars`" style="color: #A66A00; display: flex; margin: 3px 0"><Icon v-for="i in n" :key="i" name="star" :size="16" /></div></template>

<script setup>
import Icon from './Icon.vue'
defineProps({ n: Number })
</script>
