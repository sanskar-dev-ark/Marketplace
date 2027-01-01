<template>
	<div role="group" aria-label="Measure" :class="'look-' + look"><button v-for="t in list" :key="t.m" type="button" :aria-pressed="modelValue === t.m" @click="$emit('update:modelValue', t.m)"><span class="soft">{{ t.name }}</span><span class="line"><b><Num :v="num(t.v)" /></b><span v-if="look === 'bar' && t.change" class="change" :class="{ down: t.change < 0 }"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="t.change > 0 ? 'M3 9l6-6M4 3h5v5' : 'M3 3l6 6M9 4v5H4'" /></svg><Num :v="Math.abs(t.change) + '%'" /></span></span></button></div>
</template>

<script setup>
import { num } from '../insights'
// look: 'bar' (web, across a card), 'tiles' (phone) or 'row' (phone, home)
defineProps({ list: Array, modelValue: Number, look: { type: String, default: 'bar' } })
defineEmits(['update:modelValue'])
</script>

<style scoped>
button { border: 0; background: #fff; color: #101114; font-size: 14px; text-align: left; cursor: pointer; } b { font-size: 26px; line-height: 1.25; font-weight: 600; letter-spacing: -.03em; } .line { display: flex; align-items: baseline; flex-wrap: wrap; gap: 0 9px; margin-top: 2px; }
.change { display: inline-flex; align-items: center; gap: 3px; color: #0B6B43; font-size: 13px; font-weight: 500; } .change.down { color: #B42318; }
.look-bar { display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); border-bottom: 1px solid #E3E4E9; } .look-bar button { padding: 15px 20px 13px; } .look-bar [aria-pressed="true"] { box-shadow: inset 0 -2px 0 #2152F3; background: #F8FAFF; }
.look-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; } .look-tiles button { padding: 10px 14px; border: 1px solid #E3E4E9; border-radius: 12px; font-size: 15px; } .look-tiles [aria-pressed="true"] { box-shadow: inset 0 0 0 2px #2152F3; background: #F8FAFF; } .look-tiles b { font-size: 24px; }
.look-row { display: flex; justify-content: space-between; margin-bottom: 16px; } .look-row button { padding: 0 0 6px; background: none; } .look-row [aria-pressed="true"] { box-shadow: inset 0 -2px 0 #2152F3; } .look-row b { font-size: 22px; } .look-row .line { margin: 0; }
:global(.u.q .look-tiles) { gap: 10px; } :global(.u.q .look-tiles button) { padding: 11px 13px; font-size: 14px; border: 0; border-radius: 22px; box-shadow: var(--lift); color: #0D1533; transition: transform .25s cubic-bezier(.3, 1.8, .5, 1), background-color .2s; } :global(.u.q .look-tiles button:active) { transform: scale(.95); } :global(.u.q .look-tiles [aria-pressed="true"]) { background: #DCE6FF; box-shadow: inset 0 0 0 2px #2152F3; }
:global(.u.q .look-tiles b), :global(.u.q .look-row b) { font-family: var(--display); font-weight: 700; font-size: 26px; } :global(.u.q .look-tiles b) { font-size: 22px; }
:global(.u.q .look-row) { gap: 6px; margin: -6px -4px 18px; } :global(.u.q .look-row button) { flex: 1; padding: 8px 12px 9px; border-radius: 16px; transition: background-color .25s; } :global(.u.q .look-row [aria-pressed="true"]) { background: #E3EBFF; box-shadow: none; }
@media (max-width: 359px) { :global(.u.q .look-tiles) { gap: 6px; } :global(.u.q .look-tiles button) { padding: 10px 8px; font-size: 13px; } :global(.u.q .look-tiles b) { font-size: 20px; } }
</style>
