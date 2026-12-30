<template>
	<Phone :title="k.isNew.value ? 'New brand' : 'Brand kit'" back="/brands">
		<template v-if="!k.isNew.value && !Object.values(k.lock.value).some(Boolean)" #top><button type="button" class="back bad" style="margin: 0 -10px 0 0" aria-label="Delete this brand" @click="k.remove() && go('/brands')"><Icon name="trash" :size="22" /></button></template>
		<div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 20px"><Design v-for="(d, i) in previews(s.b).filter((_, n) => n !== 2)" :key="i" :d="d" :brand="s.b" style="width: 100%; border-radius: 10px" /></div>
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
