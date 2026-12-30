<template><div role="img" :aria-label="`${p}% used`" class="t"><i v-fill="'width'" :style="{ width: Math.min(100, p) + '%', background: p >= 90 ? '#B42318' : '#2152F3' }" /></div></template>

<script setup>defineProps({ p: Number })</script>

<style scoped>.t { height: 6px; border-radius: 3px; background: #DDE4FC; } i { display: block; height: 100%; border-radius: 3px; }</style>
