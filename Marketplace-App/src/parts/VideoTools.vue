<template>
	<div>
		<Seg v-model="ui.tab" class="full" label="Edit" :options="[['clip', 'Clip'], ['music', 'Music'], ['video', 'Video']]" style="display: flex; margin-bottom: 12px" />
		<template v-if="ui.tab === 'clip'">
			<DesignTools :phone="phone" :on="on" :work="clipDesk" :write="write">
				<template #colors><button v-if="many" type="button" class="btn all" @click="spread()">Use on all clips</button></template>
				<template #piece="{ id }"><button v-if="many && /^[xm]\d/.test(id)" type="button" class="btn all" @click="spread(id)">Put on all clips</button></template>
			</DesignTools>
			<div v-if="!on?.sel" class="stack this">
				<div class="head" style="margin: 0; min-height: 0"><b>Clip {{ at + 1 }} of {{ video.clips.length }}</b><span class="tiny"><button type="button" class="btn quiet icon" aria-label="Move earlier" title="Move earlier" :disabled="!at" @click="shift(-1)"><Icon name="back" :size="17" /></button><button type="button" class="btn quiet icon" aria-label="Move later" title="Move later" :disabled="at === video.clips.length - 1" @click="shift(1)"><Icon name="next" :size="17" /></button><button type="button" class="btn quiet icon" style="color: #B42318" aria-label="Remove clip" title="Remove clip" @click="drop"><Icon name="trash" :size="17" /></button></span></div>
				<Slide label="Length" :value="sel.len" :min="1" :max="most" :step="0.5" unit=" s" @set="setLen" />
				<Slide v-if="sel.d.film && sel.long > 1.5" label="Start film at" :value="sel.from ?? 0" :max="Math.floor((sel.long - 1) * 2) / 2" :step="0.5" unit=" s" @set="setFrom" />
				<Slide v-if="sel.d.film && sel.long" label="Clip sound" :value="sel.vol ?? 100" @set="setVoice" />
				<div><div class="label">Movement</div><Seg class="full" :model-value="sel.mo ?? ''" label="Movement" :options="Object.entries(MOVES)" @update:model-value="setMove" /></div>
			</div>
		</template>
		<MusicTools v-else-if="ui.tab === 'music'" />
		<div v-else class="stack">
			<div><div class="label">Duration</div><Duration :value="total" :min="limits[0]" :max="Math.max(limits[1], Math.ceil(total))" @set="setTotal" /></div>
			<div><div class="label">Shape</div><Frames :value="video.ra" @pick="(ra) => set({ ra })" /></div>
			<div><button v-for="[k, n] in [['intro', 'Opening screen'], ['outro', 'Closing screen'], ...(video.ra === '9:16' ? [['safe', 'Show what apps cover']] : [])]" :key="k" type="button" class="switch" role="switch" :aria-checked="!!video[k]" @click="set({ [k]: !video[k] })">{{ n }}</button><button type="button" class="switch pick" :aria-pressed="cover" :disabled="cover" @click="set({ cover: sel.id })">Cover<span :class="cover ? 'soft' : 'blue'">{{ cover ? `Clip ${at + 1}` : `Use clip ${at + 1}` }}</span></button></div>
		</div>
	</div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { MOVES, clipDesk, drop, limits, mostOf, sel, set, setFrom, setLen, setMove, setTotal, setVoice, shift, spread, total, ui, video, write } from '../video'
import DesignTools from './DesignTools.vue'
import Duration from './Duration.vue'
import Frames from './Frames.vue'
import Icon from './Icon.vue'
import MusicTools from './MusicTools.vue'
import Seg from './Seg.vue'
import Slide from './Slide.vue'
const props = defineProps({ phone: Boolean, on: Object })
const at = computed(() => video.clips.indexOf(sel.value)), many = computed(() => video.clips.length > 1)
const cover = computed(() => (video.cover || video.clips[0].id) === sel.value.id)
const most = computed(() => Math.max(mostOf(sel.value), sel.value.len))
watch(() => props.on?.sel, (piece) => { if (piece) ui.tab = 'clip' }) // something on the clip was touched
</script>

<style scoped>
.full :deep(button) { flex: 1; } .this { margin-top: 14px; padding-top: 14px; border-top: 1px solid #ECEEF3; } .head b { font-weight: 600; } .tiny { display: flex; gap: 2px; } .pick::after { display: none; } .pick:disabled { cursor: default; } .pick .soft { font-weight: 400; }
</style>
