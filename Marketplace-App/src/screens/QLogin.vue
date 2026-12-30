<template>
	<div class="u q"><div class="scroll"><header class="top"><Logo /></header><div class="sky"><div class="glow" aria-hidden="true" /><div class="hero"><div class="fan" aria-hidden="true"><svg v-for="(name, i) in ART" :key="name" viewBox="0 0 400 400" class="pop" :style="{ '--k': i * 2 }"><Art :name="name" /></svg></div></div></div><main class="sheet"><LoginForm /><div class="soft" style="text-align: center; margin-top: 12px">New here? <a href="/signup" class="blue" style="display: inline-block; padding: 10px 4px">Get started</a></div></main></div></div>
</template>

<script setup>
import Art from '../parts/Art.vue'
import LoginForm from '../parts/LoginForm.vue'
import Logo from '../parts/Logo.vue'
const ART = ['new-in-linen-fern-field-e1f8', 'plant-swap-saturday-from-10-3d59', '6-am-club-weekdays-pulse-gym-3a43']
</script>

<style scoped>
.fan { display: flex; justify-content: center; padding: 18px 0 26px; } .fan svg { width: 36%; aspect-ratio: 1; border-radius: 22px; box-shadow: 0 22px 36px -16px rgba(4,14,66,.85); } .fan svg:nth-child(1) { rotate: -9deg; translate: 0 12px; margin-right: -8%; } .fan svg:nth-child(2) { position: relative; z-index: 1; } .fan svg:nth-child(3) { rotate: 9deg; translate: 0 12px; margin-left: -8%; }
.sheet { padding-top: 32px; }
</style>
