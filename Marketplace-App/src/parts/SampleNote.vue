<template><p class="sample"><Icon name="bell" :size="18" /><span><b>Sample {{ what }}.</b> <slot>The server cannot manage these for admins yet, so changes stay on this device.</slot></span></p></template>

<script setup>
// Said on every admin page whose content is not on the API, so nobody takes it for real.
import Icon from './Icon.vue'
defineProps({ what: { type: String, required: true } })
</script>

<style scoped>.sample { display: flex; gap: 11px; margin: 0; padding: 12px 15px; border-radius: 16px; background: #FFF3C9; color: #4A3500; font-size: 14px; line-height: 1.45; } b { font-weight: 600; } .sample svg { margin-top: 2px; }</style>
