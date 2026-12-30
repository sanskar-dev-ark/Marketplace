<template>
	<Phone :title="k.isNew.value ? 'New brand' : 'Brand kit'" back="/brands">
		<template v-if="!k.isNew.value && !Object.values(k.lock.value).some(Boolean)" #top><button type="button" class="back bad" style="margin: 0 -10px 0 0" aria-label="Delete this brand" @click="k.remove() && go('/brands')"><Icon name="trash" :size="22" /></button></template>
		<template #hero><div class="fan"><Design v-for="(d, i) in previews(s.b).filter((_, n) => n !== 2)" :key="i" :d="d" :brand="s.b" /></div></template>
		<KitForm :k="k" />
		<template #foot><button type="button" class="btn main all" :disabled="s.busy" @click="done">{{ s.busy ? 'Saving…' : k.isNew.value ? 'Add this brand' : 'Save brand' }}</button></template>
	</Phone>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { previews, useKit } from '../brands'
import { go } from '../router'
import { db } from '../store'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import KitForm from '../parts/KitForm.vue'
import Phone from '../parts/Phone.vue'

const route = useRoute()
const k = useKit()
const s = k.s
k.pick(route.path === '/brands/new' ? '' : route.query.id ?? db.cur)
const done = async () => { if (await k.save()) go('/brands') }
</script>

<style scoped>.fan { display: flex; justify-content: center; align-items: center; padding: 6px 0 14px; } .fan svg { width: 38%; border-radius: 18px; box-shadow: 0 18px 30px -14px rgba(4,14,66,.8); } .fan svg:first-child { transform: rotate(-7deg) translateY(8px); margin-right: -7%; } .fan svg:nth-child(2) { position: relative; z-index: 1; } .fan svg:last-child:nth-child(3) { transform: rotate(7deg) translateY(8px); margin-left: -7%; }</style>
