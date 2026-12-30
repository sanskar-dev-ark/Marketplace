<template>
	<section v-if="drafts.length" aria-label="Drafts"><div class="head"><h2>Continue a draft</h2><a href="/drafts" class="blue" style="padding: 10px 0">All {{ drafts.length > 1 ? drafts.length : '' }} drafts</a></div>
		<div class="row"><button v-for="p in drafts.slice(0, 6)" :key="p.id" type="button" class="card" @click="editPost(p)"><Design :d="p.design" square style="width: 60px; flex: none; border-radius: 14px" /><span class="grow"><b>{{ p.title }}</b><span class="soft">{{ noteOf(p) }}</span></span></button></div></section>
</template>

<script setup>
import { editPost } from '../actions'
import { drafts, noteOf } from '../drafts'
import Design from './Design.vue'
</script>

<style scoped>.row { display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; margin: 0 -20px; padding: 4px 20px; } .row button { flex: 0 0 270px; display: flex; align-items: center; gap: 12px; padding: 9px; color: #101114; font-size: 14px; line-height: 1.35; text-align: left; cursor: pointer; } b { display: block; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .soft { display: block; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }</style>
