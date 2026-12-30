<template>
	<Phone title="Templates">
		<template #top><a href="/admin/new" class="btn main icon" aria-label="Design a template"><Icon name="plus" :size="22" bold /></a></template>
		<template #hero><p class="see">See them as</p><LookRow class="wide" /><Seg v-model="b.show" label="Show" :options="shows" style="margin-top: 14px" /></template>
		<LibState>
			<div class="find"><Icon name="search" :size="20" /><input v-model="b.q" type="search" class="field" aria-label="Search templates" placeholder="Search templates"></div>
			<div class="who" role="group" aria-label="Audience"><button v-for="a in auds" :key="a.id" type="button" class="chip" :aria-pressed="b.aud === a.id" @click="b.aud = a.id">{{ a.name }}</button></div>
			<TransitionGroup v-if="rows.length" tag="div" name="go" class="grid"><TplCard v-for="t in rows" :key="t.id" :t="t" @more="b.more = t" /></TransitionGroup>
			<div v-else class="card none"><Icon name="templates" :size="30" /><p>{{ lib.items.length ? 'Nothing matches this.' : 'No templates yet.' }}</p><button v-if="lib.items.length" type="button" class="btn" @click="clear">Show all</button><a v-else href="/admin/new" class="btn main"><Icon name="wand" />Design the first one</a></div>
		</LibState>
		<TplMenu :t="b.more" @close="b.more = null" />
	</Phone>
</template>

<script setup>
import { useBrowse } from '../browse'
import { lib, loadLibrary } from '../library'
import Icon from '../parts/Icon.vue'
import LibState from '../parts/LibState.vue'
import LookRow from '../parts/LookRow.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
import TplCard from '../parts/TplCard.vue'
import TplMenu from '../parts/TplMenu.vue'
loadLibrary()
const { b, rows, shows, auds, clear } = useBrowse()
</script>

<style scoped>
.see { margin: 0 0 9px; font-size: 14px; font-weight: 500; color: #DCE6FF; } .wide { margin: 0 -20px; padding: 0 20px; }
.find { position: relative; color: #434F78; } .find > svg { position: absolute; left: 16px; top: 16px; } .find .field { padding-left: 46px; border-color: transparent; box-shadow: var(--lift); }
.who { display: flex; gap: 8px; margin: 14px -20px 16px; padding: 0 20px; overflow-x: auto; scrollbar-width: none; } .chip { flex: none; } .chip[aria-pressed="true"] { background: #0B1F6B; color: #fff; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .none p { margin: 8px 0 16px; }
.go-enter-active, .go-leave-active { transition: opacity .22s, transform .22s; } .go-enter-from, .go-leave-to { opacity: 0; transform: scale(.92); } .go-leave-active { position: absolute; visibility: hidden; } .go-move { transition: transform .35s cubic-bezier(.2, .9, .3, 1); } @media (prefers-reduced-motion: reduce) { .go-enter-active, .go-leave-active, .go-move { transition: none; } }
</style>
