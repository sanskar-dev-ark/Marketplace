<template><div class="seeing" role="status"><Icon name="eye" :size="18" /><span>You see the app as <b>{{ person.n }}</b>, {{ ROLE[person.r].toLowerCase() }}</span><button type="button" @click="stopSeeing">Stop</button></div></template>

<script setup>
// Shown while the owner looks at the app the way someone of the team sees it.
import { stopSeeing } from '../entry'
import { ROLE, person } from '../store'
import Icon from './Icon.vue'
</script>

<style scoped>.seeing { position: sticky; top: 0; z-index: 20; height: 48px; box-sizing: border-box; padding: env(safe-area-inset-top) 8px 0 16px; display: flex; align-items: center; justify-content: center; gap: 10px; background: #FFD23F; color: #3D2E00; font: 500 14px/1.25 'Geist', 'Inter', system-ui, sans-serif; } span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } b { font-weight: 700; } button { flex: none; min-height: 40px; padding: 0 14px; border: 0; border-radius: 12px; background: #3D2E00; color: #fff; font: inherit; font-weight: 600; cursor: pointer; } @media (max-width: 860px) { span { flex: 1; } }</style>
