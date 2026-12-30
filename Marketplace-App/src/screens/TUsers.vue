<template>
	<Phone title="Users" back="/admin/more">
		<template #top><button type="button" class="btn main icon" aria-label="Add a user" @click="add = true"><Icon name="plus" :size="22" bold /></button></template>
		<template #hero><p style="margin: 0 0 16px; font: 700 28px/1.15 var(--display); letter-spacing: -.03em">{{ on }} of {{ users.length }} businesses are active</p><Seg v-model="f" label="Status" :options="[['all', 'All'], ['Active', 'Active'], ['Invited', 'Invited'], ['Blocked', 'Blocked']]" /></template>
		<SampleNote what="users" />
		<div class="find"><Icon name="search" :size="20" /><input v-model="q" type="search" class="field" aria-label="Search users" placeholder="Search users"></div>
		<TransitionGroup tag="div" name="go" class="rows"><SwipeRow v-for="(u, i) in rows" :key="u.id" :hint="!i" :right="u.st === 'Invited' ? null : { icon: u.st === 'Blocked' ? 'check' : 'lock', label: u.st === 'Blocked' ? 'Unblock' : 'Block', tone: u.st === 'Blocked' ? 'green' : 'grey', keep: true, go: () => block(u) }" :left="u.id === 'me' ? null : { icon: 'trash', label: 'Remove', tone: 'red', go: () => drop(u) }"><button type="button" class="card row" @click="sel = u.id"><BrandMark :brand="markOf(u)" :size="48" /><span class="grow"><b>{{ u.n }}</b><span class="soft">{{ [planOf(u).n, appOf(u.app)?.n].filter(Boolean).join(' · ') }}</span></span><span class="end"><span class="tag" :class="{ done: u.st === 'Active', err: u.st === 'Blocked' }">{{ u.st }}</span><span class="soft">{{ u.posts }} post{{ u.posts === 1 ? '' : 's' }}</span></span></button></SwipeRow></TransitionGroup>
		<p v-if="!rows.length" class="none">No users match.</p><p v-else class="soft" style="font-size: 14px">Swipe right to block, left to remove.</p>
		<Transition name="rise"><AddUsers v-if="add" @close="add = false" /></Transition>
		<Transition name="rise"><Box v-if="open" title="User" @close="sel = ''"><UserCard :u="open" @close="sel = ''" /></Box></Transition>
	</Phone>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { markOf, users } from '../admin'
import { appOf } from '../apps'
import { block, drop } from '../people'
import { planOf } from '../plans'
import AddUsers from '../parts/AddUsers.vue'
import Box from '../parts/Box.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import SampleNote from '../parts/SampleNote.vue'
import Seg from '../parts/Seg.vue'
import SwipeRow from '../parts/SwipeRow.vue'
import UserCard from '../parts/UserCard.vue'
const { query } = useRoute()
const f = ref('all'), q = ref(''), sel = ref(query.id ?? ''), add = ref(!!query.add)
const on = computed(() => users.value.filter((u) => u.st === 'Active').length)
const rows = computed(() => users.value.filter((u) => (f.value === 'all' || u.st === f.value) && `${u.n} ${u.person}`.toLowerCase().includes(q.value.trim().toLowerCase())))
const open = computed(() => users.value.find((u) => u.id === sel.value))
</script>

<style scoped>
.find { position: relative; margin: 14px 0; color: #434F78; } .find > svg { position: absolute; left: 16px; top: 16px; } .find .field { padding-left: 46px; border-color: transparent; box-shadow: var(--lift); } .rows { display: grid; gap: 10px; } .row { width: 100%; min-height: 76px; padding: 12px 14px; color: inherit; display: flex; align-items: center; gap: 13px; font-size: 15px; line-height: 1.35; text-align: left; cursor: pointer; } b { display: block; font-weight: 600; font-size: 16px; } b, .grow .soft { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .row .soft { font-size: 14px; } .end { display: grid; justify-items: end; gap: 4px; } .tag { padding: 3px 10px !important; }
.go-leave-active { transition: opacity .2s, transform .2s; } .go-leave-to { opacity: 0; transform: scale(.96); } .go-move { transition: transform .3s; } @media (prefers-reduced-motion: reduce) { .go-leave-active, .go-move { transition: none; } }
</style>
