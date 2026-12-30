<template>
	<div>
		<TransitionGroup tag="div" name="go" class="list"><SwipeRow v-for="(p, i) in drafts" :key="p.id" :off="!phone" :hint="!i" :right="{ icon: 'clock', label: 'Schedule', keep: true, go: () => planDraft(p) }" :left="{ icon: 'trash', label: 'Delete', tone: 'red', go: () => { remove(p) } }"><article class="card"><button type="button" class="open" :aria-label="`Continue ${p.title}`" @click="editPost(p)"><Design :data-art="p.id" :d="p.design" square style="width: 100%; border-radius: 14px" /></button><div class="text"><b>{{ p.title }}</b><span class="soft cap">{{ p.caption || 'No caption yet' }}</span><span style="display: flex; align-items: center; justify-content: space-between; gap: 8px"><span class="soft" style="font-size: 13px">{{ noteOf(p) }}</span><span class="nets"><Net v-for="n in p.nets" :key="n" :n="n" :size="17" /></span></span>
			<span class="acts"><button type="button" class="btn main grow" @click="planDraft(p)">Schedule</button><button type="button" class="btn grow" @click="editPost(p)">Edit</button><button type="button" class="btn icon" :aria-label="`Copy ${p.title}`" title="Copy" @click="twin(p)"><Icon name="templates" :size="17" /></button><button type="button" class="btn icon" :aria-label="`Delete ${p.title}`" title="Delete" @click="remove(p)"><Icon name="trash" :size="17" /></button></span></div></article></SwipeRow></TransitionGroup>
		<div v-if="!drafts.length" class="card none"><Icon name="pen" :size="28" /><p style="margin: 8px 0 16px">No drafts yet. Start a post and press “Save draft” to finish it later.</p><a href="/new" class="btn main"><Icon name="plus" />New post</a></div>
	</div>
</template>

<script setup>
import { editPost, remove } from '../actions'
import { drafts, noteOf, planDraft, twin } from '../drafts'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
import SwipeRow from './SwipeRow.vue'
defineProps({ phone: Boolean })
</script>

<style scoped>
.list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr)); gap: 14px; } article { display: flex; gap: 14px; padding: 12px; } .open { flex: none; width: 116px; align-self: flex-start; padding: 0; border: 0; background: none; cursor: pointer; } .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; line-height: 1.4; } b { font-size: 15px; font-weight: 600; overflow-wrap: anywhere; } .cap { font-size: 14px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; } .acts { display: flex; gap: 6px; margin-top: auto; padding-top: 6px; } .acts .btn { min-height: 40px !important; padding: 0 8px; font-size: 14px !important; } .acts .grow { min-width: max-content !important; } @media (max-width: 860px) { .open { width: 78px; } article { gap: 12px; } .acts .btn { padding: 0 10px; border-radius: 13px; } } .acts .icon { width: 40px !important; flex: none; }
.go-leave-active { transition: opacity .2s, transform .2s; } .go-leave-to { opacity: 0; transform: scale(.96); } .go-move { transition: transform .25s; } @media (prefers-reduced-motion: reduce) { .go-leave-active, .go-move { transition: none; } }
</style>
