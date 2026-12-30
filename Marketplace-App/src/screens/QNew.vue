<template>
	<Phone title="Create">
		<template #hero><p class="big">What are we posting?</p><div role="group" aria-label="Kind of post" class="kinds"><button v-for="([value, text, icon], k) in KINDS" :key="value" type="button" class="pop" :style="{ '--k': k }" :aria-pressed="s.type === value" @click="s.type = value"><Icon :name="icon" :size="25" />{{ text }}</button></div></template>
		<CreateBox phone />
	</Phone>
</template>

<script setup>
import { s } from '../create'
import CreateBox from '../parts/CreateBox.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
const KINDS = [['pic', 'Picture', 'image'], ['video', 'Video', 'film'], ['reel', 'Reel', 'play'], ['story', 'Story', 'clock']]
</script>

<style scoped>
.big { margin: 0 0 16px; font: 700 29px/1.15 var(--display); letter-spacing: -.03em; } .kinds { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; } button { min-height: 80px; padding: 0; border: 0; border-radius: 22px; background: rgba(255,255,255,.15); color: #fff; font-size: 14px; font-weight: 600; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; cursor: pointer; transition: background-color .25s, color .25s, transform .35s cubic-bezier(.3, 1.8, .5, 1); }
button[aria-pressed="true"] { background: #fff; color: #2152F3; transform: translateY(-4px); } button:active { transform: scale(.93); } @media (prefers-reduced-motion: reduce) { button { transition: none; } }
</style>
