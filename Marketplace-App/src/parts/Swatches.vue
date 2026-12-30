<template>
	<div class="pal" role="group" :aria-label="label"><button v-if="none" type="button" class="none" :aria-label="none" :aria-pressed="!value" @click="$emit('pick', undefined)" /><button v-for="c in colors" :key="c" type="button" :aria-label="c" :aria-pressed="c === now" :style="{ background: c }" @click="$emit('pick', c)" /><label class="any" title="Any colour"><input type="color" :value="now || '#ffffff'" aria-label="Any colour" @input="$emit('pick', $event.target.value.toUpperCase(), true)"></label></div>
</template>

<script setup>
// A row of colours to choose from, with any other colour at the end. `pick` says whether the colour is still being chosen.
import { computed } from 'vue'
const props = defineProps({ value: String, colors: Array, none: String, label: String })
defineEmits(['pick'])
const now = computed(() => { const x = (props.value || '').toUpperCase(); return x.length === 4 ? '#' + [...x.slice(1)].map((y) => y + y).join('') : x.slice(0, 7) })
</script>

<style scoped>
.pal { display: flex; flex-wrap: wrap; gap: 9px; } button, .any { width: 34px; height: 34px; padding: 0; box-sizing: border-box; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px #C5C9D3; cursor: pointer; } :global(.u.q .pal button), :global(.u.q .pal .any) { width: 40px; height: 40px; } [aria-pressed="true"] { box-shadow: 0 0 0 2.5px #2152F3; } .none { background: linear-gradient(to top right, #fff 46%, #E5344A 46%, #E5344A 54%, #fff 54%); }
.any { position: relative; background: conic-gradient(#E5344A, #FFC21A, #12B76A, #2456F0, #7A2BD1, #E3127E, #E5344A); } input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; } .any:has(:focus-visible) { outline: 2px solid #2152F3; outline-offset: 3px; }
</style>
