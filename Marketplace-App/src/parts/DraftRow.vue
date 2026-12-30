<template>
	<SwipeRow :off="!phone" :hint="hint" :right="{ icon: 'send', label: 'Publish', tone: 'green', keep: true, go: () => show(t, true) }" :left="{ icon: 'trash', label: 'Delete', tone: 'red', keep: true, go: () => drop(t) }"><article class="card"><a :href="`/admin/template?id=${t.id}`" :aria-label="`Finish ${t.name}`"><Design :data-art="'t' + t.id" :d="d" :brand="look" square style="width: 100%; border-radius: 14px" /></a><div class="text"><b>{{ t.name }}</b><span class="soft">{{ [t.type, forWhom(t.aud)].filter(Boolean).join(' · ') }}</span><span class="acts"><button type="button" class="btn main" @click="show(t, true)">Publish</button><a :href="`/admin/template?id=${t.id}`" class="btn">Finish</a><button type="button" class="btn icon" :aria-label="`Delete ${t.name}`" title="Delete" @click="drop(t)"><Icon name="trash" :size="17" /></button></span></div></article></SwipeRow>
</template>

<script setup>
// A template that is not live yet. On a phone it is swiped: right to publish, left to delete.
import { computed } from 'vue'
import { showKit } from '../design'
import { drop, forWhom, look, show } from '../library'
import Design from './Design.vue'
import Icon from './Icon.vue'
import SwipeRow from './SwipeRow.vue'
const props = defineProps({ t: Object, phone: Boolean, hint: Boolean })
const d = computed(() => showKit(props.t.kit))
</script>

<style scoped>article { display: flex; gap: 14px; padding: 11px; } article > a { flex: none; width: 88px; } .text { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; } b { font-size: 16px; font-weight: 600; } b, .soft { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .soft { font-size: 14px; } .acts { display: flex; gap: 6px; margin-top: auto; padding-top: 8px; } .acts .btn { min-height: 40px !important; padding: 0 12px; border-radius: 13px; font-size: 14px; } .acts .icon { width: 40px !important; margin-left: auto; }</style>
