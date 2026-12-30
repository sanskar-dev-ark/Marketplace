<template><a href="/admin/templates?show=live" class="fan" :aria-label="`${of.length} live templates. See them all`"><Design v-for="(t, i) in of.slice(0, 3)" :key="t.id" :d="showKit(t.kit)" :brand="look" square :class="'c' + i" /></a></template>

<script setup>
// The newest live templates, held like cards.
import { showKit } from '../design'
import { look } from '../library'
import Design from './Design.vue'
defineProps({ of: Array })
</script>

<style scoped>
.fan { position: relative; display: block; flex: none; width: 172px; height: 138px; } svg { position: absolute; left: 50%; top: 8px; width: 112px; margin-left: -56px; border-radius: 18px; box-shadow: 0 14px 28px -12px rgba(6,18,74,.75); transition: transform .4s cubic-bezier(.3, 1.45, .5, 1); }
.c0 { z-index: 3; } .c1 { z-index: 2; transform: translateX(-34px) rotate(-11deg) scale(.88); } .c2 { z-index: 1; transform: translateX(34px) rotate(11deg) scale(.88); } .fan:active .c0 { transform: scale(.95); } .fan:active .c1, .fan:hover .c1 { transform: translateX(-42px) rotate(-15deg) scale(.88); } .fan:active .c2, .fan:hover .c2 { transform: translateX(42px) rotate(15deg) scale(.88); }
@media (prefers-reduced-motion: no-preference) { .c0 { animation: deal .6s cubic-bezier(.3, 1.45, .5, 1) backwards; } .c1, .c2 { animation: deal .6s .12s cubic-bezier(.3, 1.45, .5, 1) backwards; } @keyframes deal { from { opacity: 0; transform: translateY(40px) scale(.7); } } } @media (prefers-reduced-motion: reduce) { svg { transition: none; } }
</style>
