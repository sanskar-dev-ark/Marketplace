<template><component :is="can('plan') ? 'a' : 'div'" v-if="m.max != null" :href="can('plan') ? '/plan' : null" class="left" :class="{ low: m.p >= 80 }"><span class="line"><b>{{ m.n }} of {{ m.max }}</b> posts<span v-if="can('plan')" class="go">{{ m.full ? 'Upgrade' : myPlan.n }}<Icon name="next" :size="14" bold /></span></span><span class="track"><i v-fill="'width'" :style="{ width: Math.min(100, m.p) + '%' }" /></span></component></template>

<script setup>
// How many posts of this month's plan are used, in one line.
import { computed } from 'vue'
import { meter, myPlan } from '../plans'
import { can } from '../store'
import Icon from './Icon.vue'
const m = computed(() => meter('posts'))
</script>

<style scoped>
.left { display: block; padding: 11px 13px 13px; border-radius: 12px; background: #F1F5FF; color: #0D1533; font-size: 14px; } .line { display: flex; align-items: baseline; gap: 5px; white-space: nowrap; } b { font-weight: 700; } .go { margin-left: auto; display: inline-flex; align-items: center; gap: 3px; color: #1237C4; font-weight: 600; } .track { display: block; height: 7px; margin-top: 9px; border-radius: 9px; background: #D5E0FF; overflow: hidden; } .track i { display: block; height: 100%; border-radius: 9px; background: linear-gradient(90deg, #7FA6FF, #2152F3); } .low { background: #FFF3C9; } .low .track { background: #F0DD9A; } .low .track i { background: #B45309; }
</style>
