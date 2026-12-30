<template>
	<Phone title="Brands" back="/menu">
		<div v-for="(b, k) in myBrands" :key="b.id" class="card one pop" :class="{ on: b.id === brandOf().id }" :style="{ '--k': k }">
			<div aria-hidden="true" class="band" :style="{ background: `linear-gradient(120deg, ${b.c[0]} 45%, ${b.c[1]})` }"><Design v-for="p in works(b)" :key="p.id" :d="p.design" :brand="b" square /></div>
			<a href="/home" :aria-current="b.id === brandOf().id || null" @click="useBrand(b.id)"><BrandMark :brand="b" :size="52" /><span class="grow"><b>{{ b.name }}</b><span class="soft">{{ count(b) }}</span></span><span v-if="b.id === brandOf().id" class="tag">In use</span></a>
			<a :href="`/brands/kit?id=${b.id}`" :aria-label="`Edit ${b.name}`" class="pen"><Icon name="pen" :size="20" /></a>
		</div>
		<a href="/brands/new" class="btn all"><Icon name="plus" :size="20" />Add a brand</a>
	</Phone>
</template>

<script setup>
import { brandOf, db, myBrands, useBrand } from '../store'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
const count = (b) => { const n = db.posts.filter((p) => p.brand === b.id).length; return n ? `${n} post${n === 1 ? '' : 's'}` : 'No posts yet' }
const works = (b) => db.posts.filter((p) => p.brand === b.id && p.design).slice(-4)
</script>

<style scoped>
.one { display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; margin-bottom: 16px; padding: 0 14px 12px; overflow: hidden; } .one.on { box-shadow: 0 0 0 2.5px #2152F3, var(--lift); }
.band { flex: 0 0 calc(100% + 28px); height: 96px; margin: 0 -14px 12px; display: flex; justify-content: center; gap: 10px; overflow: hidden; } .band svg { width: 76px; height: 76px; margin-top: 34px; border-radius: 14px; box-shadow: 0 10px 18px -8px rgba(0,0,0,.45); } .band svg:nth-child(odd) { margin-top: 20px; transform: rotate(-4deg); } .band svg:nth-child(even) { transform: rotate(4deg); }
.one > a:not(.pen) { flex: 1; min-width: 0; min-height: 56px; display: flex; align-items: center; gap: 13px; line-height: 1.3; } b { display: block; font: 700 18px/1.25 var(--display); letter-spacing: -.02em; } .soft { font-size: 14px; }
.pen { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 14px; background: #E3EBFF; color: #1237C4; }
</style>
