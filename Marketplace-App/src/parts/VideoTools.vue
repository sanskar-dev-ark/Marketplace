<template>
	<div>
		<Seg v-model="tab" class="full" label="Edit" :options="[['design', 'Design'], ['clip', 'Clip'], ['video', 'Whole video']]" style="display: flex; margin-bottom: 8px" />
		<DesignTools v-if="tab === 'design'" :phone="phone" :on="on" :work="clipDesk" what="clip" :write="write" :chips="['Faster', 'Slower', 'Bigger text', 'New colours', 'Brand colours', 'Bold font', 'Add a clip']">
			<template #whole="{ tab: t }"><button v-if="many" type="button" class="btn all" @click="spread(t)"><Icon name="parts" :size="16" />{{ { color: 'Use these colours on all clips', layout: 'Use this layout on all clips', pic: 'Use this picture on all clips', fx: 'Use these effects on all clips' }[t] }}</button></template>
			<template #piece="{ id }"><button v-if="many && /^[xm]\d/.test(id)" type="button" class="btn all" @click="spread('', id)"><Icon name="parts" :size="16" />Put this on all clips</button><button v-else-if="many && id === 'h'" type="button" class="btn all" @click="spread('font')"><Icon name="parts" :size="16" />Use this font on all clips</button></template>
		</DesignTools>
		<div v-else-if="tab === 'clip'" class="stack" style="padding-top: 10px">
			<div class="soft" style="font-size: 14px">Clip {{ at + 1 }} of {{ video.clips.length }}</div>
			<Slide label="Length" :value="sel.len" :min="1" :max="most" unit=" s" @set="setLen" />
			<div><div class="label">Movement</div><Seg class="full" :model-value="sel.mo ?? ''" label="Movement" :options="Object.entries(MOVES)" @update:model-value="setMove" /></div>
			<div class="acts"><button type="button" class="btn" :disabled="!at" @click="shift(-1)"><Icon name="back" :size="17" />Earlier</button><button type="button" class="btn" :disabled="at === video.clips.length - 1" @click="shift(1)">Later<Icon name="next" :size="17" /></button><button type="button" class="btn" :aria-pressed="cover" @click="set({ cover: sel.id })"><Icon :name="cover ? 'check' : 'image'" :size="17" />{{ cover ? 'Is the cover' : 'Make cover' }}</button><button type="button" class="btn" style="color: #B42318" @click="drop"><Icon name="trash" :size="17" />Remove</button></div>
		</div>
		<div v-else><button v-for="[k, n] in [['intro', 'Opening screen'], ['outro', 'Closing screen'], ...(video.type === 'video' ? [] : [['safe', 'Show what the app covers']])]" :key="k" type="button" class="switch" role="switch" :aria-checked="!!video[k]" style="border-bottom: 1px solid #E3E4E9" @click="set({ [k]: !video[k] })">{{ n }}</button><a :href="brand" class="btn quiet blue" style="padding: 0; margin-top: 8px">Change the brand kit</a></div>
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { MOVES, clipDesk, drop, sel, set, setLen, setMove, shift, spread, video, write } from '../video'
import DesignTools from './DesignTools.vue'
import Icon from './Icon.vue'
import Seg from './Seg.vue'
import Slide from './Slide.vue'
defineProps({ brand: String, phone: Boolean, on: Object })
const tab = ref('design')
const at = computed(() => video.clips.indexOf(sel.value)), many = computed(() => video.clips.length > 1)
const cover = computed(() => (video.cover || video.clips[0].id) === sel.value.id)
const most = computed(() => Math.max(10, Math.min(60, Math.ceil(sel.value.long || 0))))
defineExpose({ design: () => { tab.value = 'design' } })
</script>

<style scoped>
.full :deep(button) { flex: 1; } .acts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .acts .btn { justify-content: center; } .acts [aria-pressed="true"] { background: #EDF1FF; color: #1B43C9; }
</style>
