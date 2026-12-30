<template><div class="card list"><a v-for="x in advice" :key="x.id" :href="x.to"><span class="ic" :class="x.tone"><Icon :name="x.icon" :size="21" /></span><span class="grow"><b>{{ x.title }}</b><span class="soft">{{ x.note }}</span></span><span class="go">{{ x.go }}</span></a><p v-if="!advice.length" class="ok"><Icon name="check" :size="20" bold />The library is in good shape.</p></div></template>

<script setup>
// What would make the library better.
import { advice } from '../library'
import Icon from './Icon.vue'
</script>

<style scoped>
.list { padding: 4px 14px; } a { min-height: 74px; box-sizing: border-box; padding: 11px 0; display: flex; align-items: center; gap: 13px; line-height: 1.35; } a + a { border-top: 1px solid #E3EBFF; } b { display: block; font-weight: 600; font-size: 15px; } .soft { font-size: 14px; } .go { padding: 7px 14px; border-radius: 99px; background: #E3EBFF; color: #1237C4; font-size: 14px; font-weight: 600; }
.ic { flex: none; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 16px; transition: transform .3s cubic-bezier(.3, 1.8, .5, 1); } a:active .ic { transform: scale(.86) rotate(-6deg); } .a { background: #DCE6FF; color: #1237C4; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; } .ok { display: flex; align-items: center; gap: 10px; margin: 0; min-height: 64px; color: #0B6B43; font-weight: 600; }
</style>
