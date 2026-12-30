<template>
	<div class="stack">
		<div class="tiles four">
			<label class="tile up"><span class="sq"><Icon name="upload" :size="22" /></span><span>Upload</span><input type="file" accept="image/*" aria-label="Upload a picture" @change="upload"></label>
			<button v-for="(p, i) in photos" :key="'p' + i" type="button" class="tile" :aria-pressed="value === p" :aria-label="`Photo ${i + 1}`" @click="$emit('photo', p)"><span class="sq"><img :src="p" alt=""></span><span>Photo {{ i + 1 }}</span></button>
			<slot />
			<button v-for="(n, k) in DRAWINGS" :key="k" type="button" class="tile" :aria-pressed="value === k" :aria-label="`${n} picture`" @click="$emit('drawing', k)"><span class="sq"><svg viewBox="0 0 100 100" aria-hidden="true" v-html="pictures[k]" /></span><span>{{ n }}</span></button>
			<button v-for="([n], k) in SHAPES" :key="k" type="button" class="tile" :aria-pressed="value === k" :aria-label="`${n} shape`" @click="$emit('drawing', k)"><span class="sq"><svg viewBox="0 0 100 100" aria-hidden="true" v-html="pictures[k]" /></span><span>{{ n }}</span></button>
		</div>
	</div>
</template>

<script setup>
// Pictures to choose from: uploads, the brand's photos, drawings and shapes.
import { computed } from 'vue'
import { oops } from '../actions'
import { DRAWINGS, SHAPES, sketch } from '../design'
import { readPicture } from '../images'
import { brandOf } from '../store'
import Icon from './Icon.vue'
const props = defineProps({ value: String, bg: String, ac: String })
const emit = defineEmits(['photo', 'drawing'])
const photos = computed(() => { const own = brandOf().photos ?? []; return props.value?.startsWith('data:') && !own.includes(props.value) ? [props.value, ...own] : own })
const pictures = computed(() => Object.fromEntries([...Object.keys(DRAWINGS), ...Object.keys(SHAPES)].map((k) => [k, sketch(k, props.bg, props.ac)])))
async function upload(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { emit('photo', await readPicture(file, 1200, file.type === 'image/png' || file.type === 'image/svg+xml')) } catch (error) { oops(error) } }
</script>

<style scoped>
.four { grid-template-columns: repeat(4, minmax(0, 1fr)); } .tile .sq { height: auto; aspect-ratio: 1; } img { width: 100%; height: 100%; object-fit: cover; } svg { display: block; width: 100%; height: 100%; } .up { color: #1B43C9; } .up .sq { background: #EDF1FF; box-shadow: 0 0 0 1px #A9B6D8; } .up input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0; } .up:has(:focus-visible) .sq { box-shadow: 0 0 0 2.5px #2152F3; }
</style>
