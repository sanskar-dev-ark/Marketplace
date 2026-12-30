<template>
	<SwipeRow :off="!phone" :hint="hint" :right="{ icon: 'wand', label: 'Design', keep: true, go: () => go(`/admin/new?aud=${a.id}`) }" :left="{ icon: 'trash', label: 'Delete', tone: 'red', keep: true, go: () => dropAudience(a) }"><article class="card">
		<button type="button" class="open" :aria-label="`Edit ${a.name}`" @click="$emit('edit')"><span class="face" :style="{ background: TONES[tone % 4][0], color: TONES[tone % 4][1] }">{{ initials(a.name) }}</span><span class="grow"><b>{{ a.name }}</b><span class="soft">{{ a.description || 'No description yet' }}</span></span><Icon name="pen" :size="18" class="soft" /></button>
		<p class="note" :class="{ no: !a.guidance?.trim() }"><Icon :name="a.guidance?.trim() ? 'wand' : 'warn'" :size="17" /><span>{{ a.guidance?.trim() || 'No notes for the AI yet, so it designs in a general style.' }}</span></p>
		<div class="foot-row"><a v-if="mine.length" :href="`/admin/templates?aud=${a.id}`" class="pics" :aria-label="`${mine.length} templates for ${a.name}`"><Design v-for="t in mine.slice(0, 4)" :key="t.id" :d="showKit(t.kit)" :brand="look" square /><span>{{ mine.length }} template{{ mine.length === 1 ? '' : 's' }}</span></a><span v-else class="soft">No templates yet</span><a :href="`/admin/new?aud=${a.id}`" class="btn"><Icon name="wand" :size="17" />Design</a></div>
	</article></SwipeRow>
</template>

<script setup>
// An audience: who they are, what the AI is told about them, and the templates they get.
import { computed } from 'vue'
import { showKit } from '../design'
import { dropAudience, insideOf, look } from '../library'
import { go } from '../router'
import { initials } from '../store'
import Design from './Design.vue'
import Icon from './Icon.vue'
import SwipeRow from './SwipeRow.vue'
const props = defineProps({ a: Object, tone: Number, phone: Boolean, hint: Boolean })
defineEmits(['edit'])
const TONES = [['#DCE6FF', '#1237C4'], ['#FFE99A', '#5C4300'], ['#C9F2EA', '#0A5A4C'], ['#FFD9DF', '#9C1238']]
const mine = computed(() => insideOf(props.a.id))
</script>

<style scoped>
article { padding: 14px; } .open { width: 100%; padding: 0; border: 0; background: none; color: inherit; display: flex; align-items: center; gap: 13px; font-size: 14px; line-height: 1.35; text-align: left; cursor: pointer; } .face { flex: none; width: 54px; height: 54px; display: flex; align-items: center; justify-content: center; border-radius: 19px; font: 700 19px var(--display, inherit); } b { display: block; font: 700 18px/1.25 var(--display, inherit); letter-spacing: -.02em; } .open .soft { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.note { display: flex; gap: 9px; margin: 12px 0 0; padding: 10px 12px; border-radius: 14px; background: #F1F5FF; color: #26325F; font-size: 14px; line-height: 1.45; } .note span { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; white-space: pre-line; } .note svg { margin-top: 2px; } .note.no { background: #FFF3C9; color: #4A3500; }
.foot-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; font-size: 14px; } .pics { display: flex; align-items: center; min-height: 44px; font-weight: 600; } .pics svg { width: 38px; border-radius: 11px; box-shadow: 0 0 0 2px #fff; } .pics svg + svg { margin-left: -12px; } .pics span { margin-left: 10px; } .foot-row .btn { min-height: 44px; border-radius: 14px; }
</style>
