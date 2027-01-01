<template>
	<!-- eslint-disable-next-line vue/no-v-html -- draw() writes every word and colour of a person safely -->
	<svg role="img" :aria-label="`${d.vid ? 'Video' : 'Post design'}: ${label || d.h || 'Post'}`" :viewBox="`0 0 ${p.W} ${p.H}`" :preserveAspectRatio="fit ? 'xMidYMid meet' : 'xMidYMid slice'" :style="{ display: 'block', aspectRatio: square ? '1' : `${p.W} / ${p.H}` }" v-html="p.inner + play" />
</template>

<script setup>
// Any post's design, in the current look of its brand.
import { computed } from 'vue'
import { draw } from '../design'
import { brandOf } from '../store'

const props = defineProps({ d: { type: Object, required: true }, brand: Object, label: String, square: Boolean, fit: Boolean })
const p = computed(() => draw(props.d, props.brand ?? brandOf()))
// A video is told from a picture by the sign in its middle. It is not part of the design, so it is never sent.
const play = computed(() => { if (!props.d.vid) return ''; const { W, H } = p.value, r = Math.min(W, H) * 0.13; return `<g transform="translate(${W / 2} ${H / 2}) scale(${r / 20})"><circle r="20" fill="#0A0E22" fill-opacity=".62"/><path d="M-6 -9.500 10 0 -6 9.500z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></g>` })
</script>
