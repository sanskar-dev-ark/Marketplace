<template>
	<Box :title="title" @close="$emit('close')">
		<label class="btn all up"><Icon name="upload" :size="17" />Upload from device<input type="file" accept="image/*" aria-label="Upload from device" @change="$emit('file', $event)"></label>
		<section v-if="photos.length" aria-label="Your photos"><h3>Your photos</h3><div class="grid"><button v-for="(p, i) in photos" :key="i" type="button" :aria-label="`Photo ${i + 1}`" @click="$emit('photo', p)"><img :src="p" alt=""></button></div></section>
		<p v-else class="soft">Photos you add to <a :href="phone ? `/brands/kit?id=${brand.id}` : '/brands'" class="blue">your brand</a> or use in a post show here.</p>
		<section v-if="!only" aria-label="Drawings and shapes"><h3>Drawings and shapes</h3><div class="grid"><button v-for="[k, n] in DRAWN" :key="k" type="button" :aria-label="n" :title="n" @click="$emit('drawing', k)"><svg viewBox="0 0 100 100" aria-hidden="true" v-html="sketch(k, bg, ac)" /></button></div></section>
	</Box>
</template>

<script setup>
// The pictures there are to choose from: one from the device, the brand's photos and the ones used in its posts, drawings and shapes.
import { computed } from 'vue'
import { DRAWINGS, SHAPES, sketch } from '../design'
import { brandOf, db } from '../store'
import Box from './Box.vue'
import Icon from './Icon.vue'
defineProps({ title: String, phone: Boolean, bg: String, ac: String, /** Only photos: for the one behind the whole design. */ only: Boolean })
defineEmits(['close', 'file', 'photo', 'drawing'])
const DRAWN = [...Object.entries(DRAWINGS), ...Object.entries(SHAPES).map(([k, [n]]) => [k, n])]
const brand = computed(() => brandOf())
const usedIn = (d) => (d ? [d.ph, ...Object.values(d.e ?? {}).map((o) => o.ph)] : [])
const photos = computed(() => [...new Set([...(brand.value.photos ?? []), ...usedIn(db.draft?.design), ...db.posts.filter((p) => p.brand === brand.value.id).flatMap((p) => usedIn(p.design)), ...(db.video?.clips ?? []).flatMap((c) => usedIn(c.d))].filter(Boolean))].slice(0, 36))
</script>

<style scoped>
h3 { margin: 0 0 10px; font-size: 14px; font-weight: 600; } p { margin: 0; font-size: 14px; } .up { position: relative; } .up input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0; } .up:has(:focus-visible) { outline: 2px solid #2152F3; outline-offset: 2px; }
.grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; } @media (max-width: 860px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.grid button { aspect-ratio: 1; padding: 0; border: 0; border-radius: 12px; background: #F1F2F6; box-shadow: 0 0 0 1px #E3E4E9; overflow: hidden; cursor: pointer; } .grid button:hover { box-shadow: 0 0 0 2.5px #2152F3; } .grid img, .grid svg { display: block; width: 100%; height: 100%; object-fit: cover; }
</style>
