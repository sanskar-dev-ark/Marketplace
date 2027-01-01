<template>
	<div>
		<div role="group" aria-label="Preview on" class="tabs"><button v-for="(name, n) in NETWORK" :key="n" type="button" :aria-pressed="ui.see === n" @click="ui.see = n">{{ name }}</button></div>
		<article>
			<div v-if="ui.see !== 'g'" class="by"><BrandMark :brand="brand" :size="34" /><div style="line-height: 1.3"><b>{{ who }}</b><div v-if="ui.see !== 'ig'" class="soft" style="font-size: 13px">{{ draft.when === 'now' ? 'Just now' : whenOf(draft) }}</div></div></div>
			<div v-if="ui.see === 'fb' || ui.see === 'li'" class="words">{{ draft.caption }}</div>
			<Player v-if="draft.video && ui.see !== 'g'" :key="draft.video.id" :d="d" :video="draft.video" style="max-height: 62vh; border-radius: 0; background: #101114" /><Design v-else :d="ui.see === 'g' ? { ...d, vid: 0 } : d" style="width: 100%" />
			<div v-if="ui.see !== 'g'" class="acts"><span v-for="[icon, text] in ACTS[ui.see]" :key="icon"><Icon :name="icon" :size="19" />{{ text }}</span></div>
			<div v-if="ui.see === 'ig' || ui.see === 'g'" class="words" :style="{ paddingTop: ui.see === 'g' ? '14px' : 0 }"><b v-if="ui.see === 'ig'">{{ who + ' ' }}</b>{{ draft.caption }}</div>
		</article>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { accountOf, mine } from '../accounts'
import { d, draft, ui } from '../editor'
import { NETWORK, brandOf, whenOf } from '../store'
import BrandMark from './BrandMark.vue'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Player from './Player.vue'
const brand = computed(() => brandOf())
const on = computed(() => (draft.value.to ?? []).map(accountOf).find((a) => a.n === ui.see && !a.gone) ?? mine.value.find((a) => a.n === ui.see))
const who = computed(() => on.value?.name.replace(/^@/, '') || (ui.see === 'ig' ? brand.value.name.toLowerCase().replace(/\s+/g, '') : brand.value.name))
const ACTS = { fb: [['heart', 'Like'], ['comments', 'Comment'], ['upload', 'Share']], ig: [['heart', ''], ['comments', ''], ['send', '']], li: [['heart', 'Like'], ['comments', 'Comment'], ['send', 'Send']] }
</script>

<style scoped>
.tabs { display: flex; gap: 18px; border-bottom: 1px solid #D3D6DE; margin-bottom: 20px; } .tabs button { min-height: 44px; padding: 0; border: 0; border-bottom: 2px solid transparent; background: none; color: #101114; font-weight: 500; font-size: 14px; cursor: pointer; } .tabs [aria-pressed="true"] { border-color: #101114; }
article { background: #fff; border: 1px solid #E3E4E9; border-radius: 14px; overflow: hidden; box-shadow: 0 18px 40px -22px rgba(16,17,20,.4); } .by { display: flex; align-items: center; gap: 10px; padding: 12px 14px; } b { font-weight: 600; } .words { padding: 0 14px 12px; white-space: pre-line; overflow-wrap: anywhere; } .acts { display: flex; gap: 20px; padding: 12px 14px; color: #5A5E69; } .acts span { display: inline-flex; gap: 6px; align-items: center; }
</style>
