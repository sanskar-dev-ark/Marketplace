<template>
	<div class="looks" role="group" aria-label="See templates in the colours of" data-swipe><button v-for="b in looks" :key="b.id" type="button" :aria-pressed="look.id === b.id" @click="wear(b.id)"><BrandMark :brand="b" :size="28" /><span>{{ b.name || 'New brand' }}</span></button></div>
</template>

<script setup>
// A template takes the colours, name and logo of whoever uses it. Here the admin sees it as different businesses.
import { look, looks, wear } from '../library'
import BrandMark from './BrandMark.vue'
</script>

<style scoped>
.looks { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; } .looks::-webkit-scrollbar { display: none; }
button { flex: none; display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 15px 0 8px; border: 0; border-radius: 99px; background: rgba(255,255,255,.15); color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; transition: background-color .2s, color .2s, transform .25s cubic-bezier(.3, 1.8, .5, 1); } button:active { transform: scale(.95); } [aria-pressed="true"] { background: #fff; color: #1237C4; }
span { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } :global(.plainlooks button) { background: #EDF1FF !important; color: #26325F !important; } :global(.plainlooks [aria-pressed="true"]) { background: #2152F3 !important; color: #fff !important; }
@media (prefers-reduced-motion: reduce) { button { transition: none; } }
</style>
