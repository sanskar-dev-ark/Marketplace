<template>
	<Web title="Brands"><template #top><button type="button" class="btn main end" @click="id = addBrand()"><Icon name="plus" :size="16" />Add brand</button></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><nav aria-label="Brands"><button v-for="x in brands" :key="x.id" type="button" :aria-pressed="x.id === id" @click="id = x.id"><BrandMark :brand="x" :size="28" />{{ x.name }}</button></nav>
			<main style="flex: 1 1 420px; min-width: 0; background: #fff; padding: 24px clamp(16px, 3vw, 40px) 40px; box-sizing: border-box"><SampleNote what="brands" style="max-width: 802px; margin: 0 auto 24px; box-sizing: border-box">Only the brands of the app\'s own user are saved on the server. Changes to the others stay on this device.</SampleNote><BrandForm :id="id" @gone="id = brands[0].id" /></main></div>
	</Web>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { addBrand, brands } from '../admin'
import BrandForm from '../parts/BrandForm.vue'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import SampleNote from '../parts/SampleNote.vue'
import Web from '../parts/Web.vue'
const asked = useRoute().query.id
const id = ref(brands.value.some((b) => b.id === asked) ? asked : brands.value[0].id)
</script>

<style scoped>nav { flex: 0 1 250px; min-width: 220px; box-sizing: border-box; background: #fff; border-right: 1px solid #E3E4E9; padding: 10px; display: flex; flex-direction: column; gap: 2px; } nav button { min-height: 46px; display: flex; align-items: center; gap: 11px; padding: 0 10px; border: 0; border-radius: 9px; background: none; color: #101114; font-size: 14px; font-weight: 500; text-align: left; cursor: pointer; } nav [aria-pressed="true"] { background: #EDF1FF; }</style>
