<template>
	<!-- eslint-disable-next-line vue/no-v-html -- draw() writes every word and colour of a person safely -->
	<svg role="img" :aria-label="`Post design: ${label || d.h || 'Post'}`" :viewBox="`0 0 ${p.W} ${p.H}`" :preserveAspectRatio="fit ? 'xMidYMid meet' : 'xMidYMid slice'" :style="{ display: 'block', aspectRatio: square ? '1' : `${p.W} / ${p.H}` }" v-html="p.inner" />
</template>

<script setup>
// Any post's design, in the current look of its brand.
import { computed } from 'vue'
import { draw } from '../design'
import { brandOf } from '../store'

const props = defineProps({ d: { type: Object, required: true }, brand: Object, label: String, square: Boolean, fit: Boolean })
const p = computed(() => draw(props.d, props.brand ?? brandOf()))
</script>
