<template>
	<div v-if="lib.error && !lib.ready" role="alert" class="card none"><Icon name="warn" :size="28" /><p>{{ lib.error }}</p><button type="button" class="btn main" :disabled="lib.busy" @click="loadLibrary()">{{ lib.busy ? 'Trying…' : 'Try again' }}</button></div>
	<div v-else-if="!lib.ready" class="wait" role="status" aria-label="Loading the library"><i v-for="n in 4" :key="n" :style="{ animationDelay: n * 120 + 'ms' }" /></div>
	<slot v-else />
</template>

<script setup>
// While the library is on its way, and when it cannot be reached.
import { lib, loadLibrary } from '../library'
import Icon from './Icon.vue'
</script>

<style scoped>
p { margin: 8px 0 16px; } .wait { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 42vw), 1fr)); gap: 14px; } .wait i { aspect-ratio: .82; border-radius: 22px; background: #DCE5FC; animation: skl 1s ease-in-out infinite alternate; } @keyframes skl { to { opacity: .45; } }
@media (prefers-reduced-motion: reduce) { .wait i { animation: none; } }
</style>
