<template>
	<Web title="Templates"><template #top><a href="/admin/new" class="btn main end"><Icon name="wand" :size="16" />Design a template</a></template>
		<div class="page2"><section aria-label="Audiences" class="auds"><h2>Audiences</h2><button v-for="a in auds" :key="a.id" type="button" :aria-pressed="b.aud === a.id" @click="b.aud = a.id"><span class="grow">{{ a.name }}</span><span class="soft">{{ a.n }}</span></button><a href="/admin/audiences" class="blue">Manage audiences</a></section>
			<main><div class="bar"><Seg v-model="b.show" label="Show" :options="shows" /><span class="find"><Icon name="search" :size="17" /><input v-model="b.q" type="search" class="field" aria-label="Search templates" placeholder="Search templates"></span></div>
				<div class="as"><span class="soft">See them as</span><LookRow class="plainlooks" /></div>
				<LibState><TransitionGroup v-if="rows.length" tag="div" name="go" class="grid"><TplCard v-for="t in rows" :key="t.id" :t="t" @more="b.more = t" /></TransitionGroup><div v-else class="card none"><p>{{ lib.items.length ? 'Nothing matches this.' : 'No templates yet.' }}</p><button v-if="lib.items.length" type="button" class="btn" @click="clear">Show all</button><a v-else href="/admin/new" class="btn main">Design the first one</a></div></LibState></main></div>
		<TplMenu :t="b.more" @close="b.more = null" />
	</Web>
</template>

<script setup>
import { useBrowse } from '../browse'
import { lib, loadLibrary } from '../library'
import Icon from '../parts/Icon.vue'
import LibState from '../parts/LibState.vue'
import LookRow from '../parts/LookRow.vue'
import Seg from '../parts/Seg.vue'
import TplCard from '../parts/TplCard.vue'
import TplMenu from '../parts/TplMenu.vue'
import Web from '../parts/Web.vue'
loadLibrary()
const { b, rows, shows, auds, clear } = useBrowse()
</script>

<style scoped>
.page2 { flex: 1; display: flex; flex-wrap: wrap; } .auds { flex: 0 0 226px; box-sizing: border-box; background: #fff; border-right: 1px solid #E3E4E9; padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; } .auds h2 { padding: 4px 10px 8px; } .auds button { min-height: 42px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border: 0; border-radius: 12px; background: none; color: #0D1533; font-size: 14px; font-weight: 500; text-align: left; cursor: pointer; } .auds [aria-pressed="true"] { background: #E3EBFF; color: #1237C4; } .auds a { padding: 12px; }
main { flex: 1 1 520px; min-width: 0; padding: 20px clamp(16px, 2.5vw, 28px) 40px; box-sizing: border-box; } .bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; } .find { position: relative; width: 260px; color: #55607E; } .find svg { position: absolute; left: 12px; top: 12px; } .find .field { padding-left: 38px; } .as { display: flex; align-items: center; gap: 12px; margin: 14px 0 18px; } .as > .soft { flex: none; } .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(196px, 1fr)); gap: 18px; } .none p { margin: 0 0 14px; }
.go-move { transition: transform .35s cubic-bezier(.2, .9, .3, 1); } .go-leave-active { display: none; } .go-enter-active { transition: opacity .22s, transform .22s; } .go-enter-from { opacity: 0; transform: scale(.94); } @media (prefers-reduced-motion: reduce) { .go-move, .go-enter-active { transition: none; } }
</style>
