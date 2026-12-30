<template>
	<Phone title="Comments" back="/results">
		<template #hero><p class="big">{{ fresh.length ? `${fresh.length} ${fresh.length === 1 ? 'person is' : 'people are'} waiting for a reply` : 'You are all caught up' }}</p><Seg v-model="view.is" label="Show" :options="LISTS" /></template>
		<TransitionGroup tag="div" name="go" class="list"><SwipeRow v-for="(c, i) in rows" :key="c.id" :right="RIGHT(c)" :left="LEFT(c)" :hint="!i && hint"><a :href="`/comments/reply?id=${c.id}`" class="card one"><CommentPic :c="c" :size="54" /><span class="grow"><span class="who"><b>{{ c.who }}</b><span class="soft">{{ ago(c.at) }}</span></span><Stars v-if="c.stars" :n="c.stars" /><span class="what">{{ c.text }}</span></span></a></SwipeRow></TransitionGroup>
		<div v-if="!rows.length" class="card none"><Icon name="check" :size="34" bold style="color: #2152F3" /><p style="margin: 8px 0 0">Nothing here right now.</p></div>
		<p class="soft" style="font-size: 14px">{{ can('reply') && rows.length && view.is === 'new' ? 'Swipe right to save the suggested reply, left to hide. ' : '' }}{{ NOTE }}</p>
	</Phone>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { LISTS, NOTE, answer, hide, show } from '../comments'
import { ago, can, comments, fresh } from '../store'
import CommentPic from '../parts/CommentPic.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
import Stars from '../parts/Stars.vue'
import SwipeRow from '../parts/SwipeRow.vue'
const view = reactive({ is: 'new' })
const rows = computed(() => comments.value.filter((c) => c.state === view.is))
const RIGHT = (c) => (!can('reply') ? null : c.state === 'new' ? { icon: 'check', label: 'Save reply', tone: 'green', go: () => !!answer(c) } : { icon: 'undo', label: 'To new', go: () => { show(c) } })
const LEFT = (c) => (can('reply') && c.state === 'new' && c.net !== 'g' ? { icon: 'close', label: 'Hide', tone: 'grey', go: () => { hide(c) } } : null)
// The first row shows that it can be swiped, once per visit.
const hint = !sessionStorage.getItem('swiped')
sessionStorage.setItem('swiped', '1')
</script>

<style scoped>
.big { margin: 0 0 16px; font: 700 26px/1.18 var(--display); letter-spacing: -.03em; } .list { position: relative; display: grid; gap: 12px; } .one { display: flex; gap: 15px; padding: 14px 16px 14px 14px; } .who { display: flex; justify-content: space-between; align-items: baseline; } .who b { font-weight: 700; } .who .soft { font-size: 14px; } .what { display: block; line-height: 1.4; }
.go-move { transition: transform .3s cubic-bezier(.2, .9, .3, 1); } .go-leave-active { position: absolute; left: 0; right: 0; opacity: 0; } .go-enter-active { transition: opacity .3s, transform .3s; } .go-enter-from { opacity: 0; transform: translateY(14px); } @media (prefers-reduced-motion: reduce) { .go-move, .go-enter-active { transition: none; } }
</style>
