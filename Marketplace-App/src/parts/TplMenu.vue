<template>
	<Transition name="rise"><Box v-if="t" :title="moving ? 'Who is it for?' : t.name" @close="$emit('close')">
		<div v-if="!moving" class="list">
			<div class="lead"><Design :d="showKit(t.kit)" :brand="look" square style="width: 74px; flex: none; border-radius: 14px" /><div class="grow"><span class="tag" :class="{ done: t.live }"><Icon :name="t.live ? 'eye' : 'pen'" :size="14" bold />{{ t.live ? 'Live for users' : 'Draft' }}</span><span class="soft">{{ [t.type, forWhom(t.aud)].filter(Boolean).join(' · ') }}<br>Changed {{ ago(t.at) }}</span></div></div>
			<button v-for="x in acts" :key="x.label" type="button" class="row" :class="{ bad: x.bad }" @click="x.go"><span class="ic" :class="x.tone"><Icon :name="x.icon" :size="20" /></span>{{ x.label }}</button>
		</div>
		<div v-else class="list"><button v-for="a in [{ id: 0, name: 'Everyone' }, ...lib.audiences]" :key="a.id" type="button" class="row" :aria-pressed="t.aud === a.id" @click="done(() => move(t, a.id))"><span class="ic a"><Icon :name="a.id ? 'team' : 'home'" :size="20" /></span><span class="grow">{{ a.name }}</span><Icon v-if="t.aud === a.id" name="check" class="blue" bold /></button></div>
	</Box></Transition>
</template>

<script setup>
// Everything that can be done with a template, in a panel.
import { computed, ref, watch } from 'vue'
import { showKit } from '../design'
import { drop, forWhom, lib, look, move, show, twin } from '../library'
import { go } from '../router'
import { ago } from '../store'
import Box from './Box.vue'
import Design from './Design.vue'
import Icon from './Icon.vue'
const props = defineProps({ t: Object })
const emit = defineEmits(['close'])
const moving = ref(false)
watch(() => props.t, () => { moving.value = false })
const done = (work) => { emit('close'); return work() }
const acts = computed(() => [
	{ label: 'Edit', icon: 'pen', tone: 'a', go: () => go(`/admin/template?id=${props.t.id}`) },
	props.t.live ? { label: 'Withdraw', icon: 'lock', tone: 'b', go: () => { const { t } = props; done(() => show(t, false)) } } : { label: 'Publish', icon: 'send', tone: 'd', go: () => { const { t } = props; done(() => show(t, true)) } },
	{ label: 'Duplicate', icon: 'copy', tone: 'a', go: () => { const { t } = props; done(() => twin(t)) } },
	{ label: 'Change who it is for', icon: 'team', tone: 'a', go: () => { moving.value = true } },
	{ label: 'Delete', icon: 'trash', tone: 'c', bad: true, go: () => { const { t } = props; done(() => drop(t)) } }
])
</script>

<style scoped>
.list { display: grid; } .lead { display: flex; align-items: center; gap: 14px; padding-bottom: 14px; line-height: 1.4; } .lead .soft { display: block; margin-top: 6px; font-size: 14px; }
.row { min-height: 60px; padding: 0; border: 0; border-top: 1px solid #E3EBFF; background: none; color: #0D1533; display: flex; align-items: center; gap: 14px; font-size: 16px; font-weight: 600; text-align: left; cursor: pointer; } .row.bad { color: #B4122E; }
.ic { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 14px; transition: transform .3s cubic-bezier(.3, 1.8, .5, 1); } .row:active .ic { transform: scale(.86) rotate(-6deg); } .a { background: #DCE6FF; color: #1237C4; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; }
@media (hover: hover) { .row:hover { background: #F6F8FF; } }
</style>
