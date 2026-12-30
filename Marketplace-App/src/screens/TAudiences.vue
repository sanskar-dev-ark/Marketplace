<template>
	<Phone title="Audiences">
		<template #top><button type="button" class="btn main icon" aria-label="New audience" @click="box = {}"><Icon name="plus" :size="22" bold /></button></template>
		<template #hero><p style="margin: 0; font: 700 28px/1.15 var(--display); letter-spacing: -.03em">Tell the AI who it is designing for</p></template>
		<LibState><TransitionGroup tag="div" name="go" class="rows"><AudCard v-for="(a, i) in lib.audiences" :key="a.id" :a="a" :tone="i" phone :hint="!i" @edit="box = a" /></TransitionGroup>
			<button type="button" class="new" @click="box = {}"><Icon name="plus" :size="20" bold />New audience</button><p v-if="lib.audiences.length" class="soft tip">Swipe right to design for them, left to delete.</p></LibState>
		<Transition name="rise"><AudBox v-if="box" :of="box" @close="box = null" /></Transition>
	</Phone>
</template>

<script setup>
import { lib } from '../library'
import { useAudience } from '../audience'
import AudBox from '../parts/AudBox.vue'
import AudCard from '../parts/AudCard.vue'
import Icon from '../parts/Icon.vue'
import LibState from '../parts/LibState.vue'
import Phone from '../parts/Phone.vue'
const box = useAudience()
</script>

<style scoped>.rows { display: grid; gap: 14px; } .rows:not(:empty) + .new { margin-top: 14px; } .new { width: 100%; min-height: 64px; border: 2px dashed #8FA6E8; border-radius: 22px; background: none; color: #1B43C9; display: flex; align-items: center; justify-content: center; gap: 9px; font-size: 16px; font-weight: 600; cursor: pointer; transition: transform .25s cubic-bezier(.3, 1.45, .5, 1); } .new:active { transform: scale(.97); } .tip { font-size: 14px; } .go-leave-active { transition: opacity .2s, transform .2s; } .go-leave-to { opacity: 0; transform: scale(.96); } .go-move { transition: transform .3s; } @media (prefers-reduced-motion: reduce) { .go-leave-active, .go-move { transition: none; } }</style>
