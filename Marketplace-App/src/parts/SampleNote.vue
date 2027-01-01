<template><div class="sample" :class="{ pop }"><button type="button" class="tag" :aria-expanded="open" @click="open = !open">{{ label }}<Icon name="info" :size="14" bold /></button><p v-if="open" role="status"><slot>These {{ what }} are examples. The server cannot manage them for admins yet, so changes stay on this device.</slot></p></div></template>

<script setup>
// Said wherever something is not on the API yet, so nobody takes it for real: a small tag, and the reason when it is pressed.
import { ref } from 'vue'
import Icon from './Icon.vue'
defineProps({ what: { type: String, default: 'things' }, label: { type: String, default: 'Sample' }, pop: Boolean }) // pop: the reason floats under the tag, for a tag beside a heading
const open = ref(false)
</script>

<style scoped>.sample { display: block; } .tag { position: relative; border: 0; background: #FFF0BD !important; color: #5A4000 !important; font: 500 13px/1.5 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer; padding: 2px 8px 2px 10px; } .tag::after { content: ''; position: absolute; inset: -10px; } p { margin: 8px 0 0; padding: 10px 13px; border-radius: 12px; background: #FFF7DC; color: #4A3500; font-size: 14px; line-height: 1.45; text-align: left; } .pop { position: relative; } .pop p { position: absolute; z-index: 6; right: 0; top: 100%; width: 250px; box-sizing: border-box; box-shadow: 0 14px 30px -12px rgba(16,17,20,.4); }</style>
