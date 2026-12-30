<template>
	<Phone title="Brands" back="/admin/more">
		<template #top><button type="button" class="btn main icon" aria-label="Add a brand" @click="id = addBrand()"><Icon name="plus" :size="22" bold /></button></template>
		<template #hero><p style="margin: 0; font: 700 28px/1.15 var(--display); letter-spacing: -.03em">{{ brands.length }} brands, each with its own look</p></template>
		<SampleNote what="brands">Only the brands of the app\'s own user are saved on the server. Changes to the others stay on this device.</SampleNote>
		<div class="grid"><button v-for="(b, k) in brands" :key="b.id" type="button" class="card pop" :style="{ '--k': k }" @click="id = b.id"><Design :d="previews(b)[0]" :brand="b" square style="width: 100%; border-radius: 16px" /><span class="line"><BrandMark :brand="b" :size="30" /><b>{{ b.name }}</b></span></button></div>
		<Transition name="rise"><Box v-if="id" title="Brand" @close="id = ''"><BrandForm :id="id" phone @saved="id = ''" @gone="id = ''" /></Box></Transition>
	</Phone>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { addBrand, brands } from '../admin'
import { previews } from '../brands'
import Box from '../parts/Box.vue'
import BrandForm from '../parts/BrandForm.vue'
import BrandMark from '../parts/BrandMark.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import SampleNote from '../parts/SampleNote.vue'
const asked = useRoute().query.id
const id = ref(brands.value.some((b) => b.id === asked) ? asked : '')
</script>

<style scoped>.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 14px; } .grid button { padding: 8px 8px 11px; color: inherit; font-size: 15px; text-align: left; cursor: pointer; } .line { display: flex; align-items: center; gap: 9px; margin: 10px 4px 0; } b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }</style>
