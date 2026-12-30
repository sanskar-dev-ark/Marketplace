<template>
	<div>
		<Seg v-model="tab" class="full" label="Edit" :options="[['clip', 'Clip'], ['text', 'Text'], ['brand', 'Brand'], ['cover', 'Cover']]" style="display: flex; margin-bottom: 18px" />
		<div v-if="tab === 'clip' && sel"><label class="label" for="len">Length of this clip: {{ sel.len }} second{{ sel.len > 1 ? 's' : '' }}</label><input id="len" type="range" min="1" :max="most" :value="sel.len" @input="setLen(+$event.target.value)"><div class="chips" style="margin-top: 14px"><button type="button" class="btn" :disabled="sel === video.clips[0]" @click="shift(-1)"><Icon name="back" :size="17" />Earlier</button><button type="button" class="btn" :disabled="sel === video.clips.at(-1)" @click="shift(1)">Later<Icon name="next" :size="17" /></button><button type="button" class="btn" style="color: #B42318" @click="drop">Remove</button></div></div>
		<div v-else-if="tab === 'text'" class="stack" style="gap: 14px"><div><label class="label" for="vh">Headline</label><input id="vh" v-model="db.video.h" class="field" maxlength="28"></div><div><label class="label" for="vs">Second line</label><input id="vs" v-model="db.video.sub" class="field" maxlength="40"></div><button type="button" class="btn" @click="write"><Icon name="wand" :size="16" />Write it for me</button></div>
		<div v-else-if="tab === 'brand'"><button v-for="[k, n] in [['logo', 'Logo'], ['intro', 'Opening screen'], ['outro', 'Closing screen'], ...(video.type === 'video' ? [] : [['safe', 'Show what the app covers']])]" :key="k" type="button" class="switch" role="switch" :aria-checked="video[k]" style="border-bottom: 1px solid #E3E4E9" @click="db.video[k] = !db.video[k]">{{ n }}</button><a :href="brand" class="btn quiet blue" style="padding: 0; margin-top: 8px">Change the brand kit</a></div>
		<div v-else-if="tab === 'cover'" class="covers"><button v-for="(c, i) in video.clips" :key="c.id" type="button" :aria-label="`Use clip ${i + 1} as cover`" :aria-pressed="(video.cover || video.clips[0].id) === c.id" @click="db.video.cover = c.id"><img :src="c.pic" alt=""></button></div>
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { db } from '../store'
import { drop, sel, setLen, shift, video, write } from '../video'
import Icon from './Icon.vue'
import Seg from './Seg.vue'
defineProps({ brand: String })
const tab = ref('text')
const most = computed(() => Math.max(10, Math.min(60, Math.ceil(sel.value.long || 0))))
defineExpose({ clip: () => { tab.value = 'clip' } })
</script>

<style scoped>
.full :deep(button) { flex: 1; } .covers { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; } .covers button { padding: 2px; border: 3px solid transparent; border-radius: 12px; background: none; cursor: pointer; } .covers [aria-pressed="true"] { border-color: #2152F3; } img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 7px; display: block; }
</style>
