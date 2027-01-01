<template>
	<Web title="Brands">
		<template #top><button type="button" class="btn main end" @click="add"><Icon name="plus" :size="16" />Add brand</button></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap">
			<nav aria-label="Your brands" class="list">
				<button v-for="b in db.brands" :key="b.id" type="button" :aria-pressed="b.id === s.id" @click="k.pick(b.id)">
					<BrandMark :brand="b" :size="40" /><span class="grow"><b>{{ b.name }}</b><span class="soft">{{ note(b) }}</span></span><Icon v-if="b.id === db.cur" name="check" bold style="color: #2152F3" />
				</button>
				<button v-if="k.isNew.value" type="button" aria-pressed="true"><BrandMark :brand="s.b" :size="40" /><span class="grow"><b>{{ s.b.name || 'New brand' }}</b><span class="soft">Not saved yet</span></span></button>
			</nav>
			<main style="flex: 1 1 400px; min-width: 0; background: #fff; padding: 24px clamp(16px, 3vw, 40px) 40px; box-sizing: border-box">
				<div style="max-width: 520px; margin: 0 auto">
					<KitForm :k="k" />
					<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; padding-top: 18px; border-top: 1px solid #E3E4E9">
						<button type="button" class="btn main" :disabled="s.busy" @click="k.save">{{ s.busy ? 'Saving…' : k.isNew.value ? 'Add this brand' : 'Save brand' }}</button>
						<button v-if="!k.isNew.value && s.id !== db.cur" type="button" class="btn" @click="useBrand(s.id)">Switch to this brand</button>
						<a href="/accounts" class="btn"><Icon name="accounts" :size="16" />Accounts</a>
						<button v-if="k.isNew.value" type="button" class="btn quiet end" @click="k.pick(db.cur)">Cancel</button>
						<button v-else-if="!Object.values(k.lock.value).some(Boolean)" type="button" class="btn quiet end bad icon" aria-label="Delete brand" title="Delete brand" @click="k.remove"><Icon name="trash" :size="17" /></button>
					</div>
				</div>
			</main>
			<aside aria-label="Preview" style="flex: 0 1 380px; min-width: 280px; box-sizing: border-box; background: #F6F6F8; border-left: 1px solid #E3E4E9; padding: 24px">
				<h2 style="margin-bottom: 14px">Posts in this brand</h2>
				<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px"><Design v-for="(d, i) in previews(s.b)" :key="i" :d="d" :brand="s.b" style="width: 100%; border-radius: 10px" /></div>
			</aside>
		</div>
	</Web>
</template>

<script setup>
import { nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { previews, useKit } from '../brands'
import { accountsFor } from '../accounts'
import { db, useBrand } from '../store'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import KitForm from '../parts/KitForm.vue'
import Web from '../parts/Web.vue'

const route = useRoute()
const k = useKit()
const s = k.s
const add = () => { k.pick(''); nextTick(() => document.getElementById('kit-name')?.focus()) }
if (route.path === '/brands/new') add(); else k.pick(route.query.id ?? db.cur)
const note = (b) => { const n = db.posts.filter((p) => p.brand === b.id).length; const on = accountsFor(b.id).length; return `${n} post${n === 1 ? '' : 's'}, ${on} account${on === 1 ? '' : 's'}` }
</script>

<style scoped>
.list { flex: 0 1 280px; min-width: 240px; box-sizing: border-box; background: #fff; border-right: 1px solid #E3E4E9; padding: 10px; display: flex; flex-direction: column; gap: 4px; }
.list button { width: 100%; min-height: 64px; display: flex; align-items: center; gap: 12px; padding: 0 10px; border: 0; border-radius: 10px; background: #fff; color: #101114; font-size: 13px; line-height: 1.4; text-align: left; cursor: pointer; }
.list button[aria-pressed="true"] { background: #EDF1FF; } .list b { display: block; font-size: 15px; font-weight: 600; }
</style>
