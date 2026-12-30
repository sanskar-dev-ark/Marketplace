<template><div class="card first"><label class="grow" for="fp"><b>New users start on</b><span class="soft">You can give any user another plan</span></label><select id="fp" class="field" :value="adm.company.plan" @change="adm.company.plan = $event.target.value; log(`made ${planOf({ plan: adm.company.plan }).n} the plan for new users`); say('Saved')"><option v-for="p in adm.plans" :key="p.id" :value="p.id">{{ p.n }}</option></select></div></template>

<script setup>
import { say } from '../actions'
import { adm, log } from '../admin'
import { planOf } from '../plans'
</script>

<style scoped>.first { display: flex; align-items: center; gap: 14px; padding: 14px 16px; line-height: 1.4; } b { display: block; font-weight: 600; } .soft { display: block; font-size: 14px; } .field { width: 140px; flex: none; }</style>
