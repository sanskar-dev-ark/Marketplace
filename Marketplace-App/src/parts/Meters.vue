<template><div class="list"><div v-for="m in meters" :key="m.id" class="m" :class="{ full: m.full }"><span class="ic" :class="m.tone"><Icon :name="m.icon" :size="20" /></span><div class="grow"><div class="line"><b>{{ TITLE[m.id] }}</b><span><Num :v="m.n" />{{ m.max == null ? '' : ` of ${m.max.toLocaleString('en-IN')}` }}</span></div><div v-if="m.max != null" class="track"><i v-fill="'width'" :style="{ width: Math.min(100, m.p) + '%' }" /></div><span class="soft">{{ m.max == null ? 'No limit' : m.n > m.max ? `${m.n - m.max} over your plan` : m.full ? 'All used' : `${(m.max - m.n).toLocaleString('en-IN')} left${NOTE[m.id] ?? ''}` }}</span></div></div></div></template>

<script setup>
// How much of the plan is used.
import { meters } from '../plans'
import Icon from './Icon.vue'
const TITLE = { posts: 'Posts', accounts: 'Social accounts', brands: 'Brands', people: 'People', ai: 'AI designs' }
const NOTE = { posts: ' this month', ai: ' this month' }
</script>

<style scoped>
.m { display: flex; align-items: center; gap: 14px; min-height: 82px; line-height: 1.35; } .m + .m { border-top: 1px solid #E3EBFF; } .line { display: flex; justify-content: space-between; gap: 10px; } b { font-weight: 600; } .soft { font-size: .9em; } .track { height: 8px; margin: 7px 0 5px; border-radius: 9px; background: #E3EBFF; overflow: hidden; } .track i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, #7FA6FF, #2152F3); } .full .track i { background: #B4122E; } .full .soft { color: #9C1238; font-weight: 500; }
.ic { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 15px; } .a { background: #DCE6FF; color: #1237C4; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; }
</style>
