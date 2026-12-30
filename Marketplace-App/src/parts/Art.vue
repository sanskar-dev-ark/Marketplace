<template><g v-html="art[name]" /></template>

<script setup>
// The posts' artwork, drawn inside whichever <svg> uses it. It comes from our own file, never from a person.
import art from './art.json'
defineProps({ name: { type: String, required: true } })
</script>
