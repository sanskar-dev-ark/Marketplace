<template>
	<div><div v-if="label" class="line"><span>{{ label }}</span><span class="soft">{{ said }}</span></div>
		<div class="tints" role="group" :aria-label="label"><button v-if="none" type="button" class="no" :aria-label="none" :title="none" :aria-pressed="!value" @click="$emit('pick', null)" /><button v-for="[k, n] in TOKENS" :key="k" type="button" :aria-label="n" :title="n" :aria-pressed="value === k" :style="{ background: all[k] }" @click="$emit('pick', k)" /><label class="any" :class="{ on: fixed }" title="One fixed colour"><input type="color" :value="fixed ? value : '#2152F3'" aria-label="One fixed colour" @input="$emit('pick', $event.target.value.toUpperCase())"></label></div></div>
</template>

<script setup>
// A colour of a template: a part of the brand, so it changes with whoever uses it, or one fixed colour.
import { computed } from 'vue'
import { look } from '../library'
import { TOKENS, colorsOf } from '../sheet'
const props = defineProps({ value: String, label: String, none: String })
defineEmits(['pick'])
const all = computed(() => colorsOf(look.value))
const fixed = computed(() => /^#/.test(props.value ?? ''))
const said = computed(() => (fixed.value ? props.value.toUpperCase() : props.value ? TOKENS.find(([k]) => k === props.value)?.[1] : props.none))
</script>

<style scoped>
.line { display: flex; justify-content: space-between; margin-bottom: 9px; font-size: 14px; font-weight: 600; } .line .soft { font-weight: 400; } .tints { display: flex; flex-wrap: wrap; gap: 9px; }
button, .any { position: relative; width: 38px; height: 38px; padding: 0; box-sizing: border-box; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px #B9C6EA; cursor: pointer; transition: transform .25s cubic-bezier(.3, 1.8, .5, 1); } :global(.u.q .tints > *) { width: 44px !important; height: 44px !important; } button:active { transform: scale(.88); } [aria-pressed="true"], .any.on { box-shadow: 0 0 0 3px #2152F3; }
.no { background: linear-gradient(to top right, #fff 46%, #E5344A 46%, #E5344A 54%, #fff 54%); } .any { background: conic-gradient(#E5344A, #FFC21A, #12B76A, #2456F0, #7A2BD1, #E3127E, #E5344A); } input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; } .any:has(:focus-visible) { outline: 2px solid #2152F3; outline-offset: 4px; }
</style>
