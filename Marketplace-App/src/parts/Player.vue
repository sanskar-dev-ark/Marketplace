<template>
	<div class="player"><video v-if="src" :key="src" controls playsinline preload="metadata" :src="src" :poster="d.src" :aria-label="`Video: ${d.h || 'post'}`" @error="lost = true" /><Design v-else :d="d" fit /><p v-if="lost" class="soft">The video is not on this device any more. This is its cover.</p></div>
</template>

<script setup>
// The video of a post, with its cover until it plays.
import { ref, watch } from 'vue'
import { links, playable } from '../clips'
import Design from './Design.vue'
const props = defineProps({ d: { type: Object, required: true }, video: { type: Object, required: true } })
const src = ref(''), lost = ref(false)
// The link is renewed now and then; a video that is already there keeps playing.
watch([() => props.video.id, () => !!links[props.video.media]], async () => { const v = props.video, url = await playable(v); if (v === props.video) { src.value = url; lost.value = false } }, { immediate: true })
</script>

<style scoped>.player { border-radius: inherit; overflow: hidden; } video { display: block; max-width: 100%; max-height: inherit; margin: 0 auto; border-radius: inherit; background: #101114; } p { margin: 8px 0 0; font-size: 13px; }</style>
