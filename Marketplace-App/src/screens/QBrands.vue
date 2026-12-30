<template>
	<Phone title="Brands" back="/menu">
		<div v-for="b in db.brands" :key="b.id" class="card one" :class="{ on: b.id === db.cur }">
			<a href="/home" :aria-current="b.id === db.cur || null" @click="useBrand(b.id)"><BrandMark :brand="b" :size="48" /><span class="grow"><b>{{ b.name }}</b><span class="soft">{{ count(b) }}</span></span><Icon v-if="b.id === db.cur" name="check" :size="22" bold style="color: #2152F3" /></a>
			<a :href="`/brands/kit?id=${b.id}`" :aria-label="`Edit ${b.name}`" class="pen"><Icon name="pen" :size="20" /></a>
		</div>
		<a href="/brands/new" class="btn all"><Icon name="plus" :size="20" />Add a brand</a>
	</Phone>
</template>

<script setup>
import { db, useBrand } from '../store'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
const count = (b) => { const n = db.posts.filter((p) => p.brand === b.id).length; return n ? `${n} post${n === 1 ? '' : 's'}` : 'No posts yet' }
</script>

<style scoped>
.one { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 12px; } .one.on { box-shadow: 0 0 0 1px #2152F3; border-color: #2152F3; }
.one a:first-child { flex: 1; min-width: 0; min-height: 52px; display: flex; align-items: center; gap: 12px; line-height: 1.35; } b { display: block; font-weight: 600; } .soft { font-size: 14px; }
.pen { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
</style>
