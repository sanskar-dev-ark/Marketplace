<template>
	<div class="stack">
		<div>
			<div class="label">Logo</div>
			<div style="display: flex; align-items: center; flex-wrap: wrap; gap: 14px">
				<BrandMark :brand="b" :size="64" />
				<template v-if="!k.lock.value.logo">
					<label class="btn"><Icon name="upload" :size="16" />{{ b.logo ? 'Change logo' : 'Upload logo' }}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" aria-label="Upload logo" @change="k.logo"></label>
					<button v-if="b.logo" type="button" class="btn quiet" @click="k.noLogo">Remove</button>
				</template>
				<span v-else class="soft" style="display: inline-flex; align-items: center; gap: 6px"><Icon name="lock" :size="16" />Locked by your admin</span>
			</div>
		</div>
		<div>
			<label class="label" for="kit-name">Brand name</label>
			<input id="kit-name" class="field" maxlength="22" placeholder="For example, Harbour Arts" :value="b.name" :disabled="k.lock.value.det" :aria-invalid="!!k.s.error" @input="k.set({ name: $event.target.value })">
			<div v-if="k.s.error" role="alert" class="bad" style="margin-top: 5px">{{ k.s.error }}</div>
		</div>
		<div>
			<div class="label">Colours<span v-if="k.lock.value.col" class="soft" style="font-weight: 400"> (locked by your admin)</span></div>
			<div class="colors">
				<label v-for="(name, i) in ['Main', 'Accent', 'Dark']" :key="name"><span :style="{ background: b.c[i] }"><input type="color" :value="b.c[i]" :disabled="k.lock.value.col" :aria-label="`${name} colour`" @input="k.color(i, $event.target.value)"></span>{{ name }}</label>
			</div>
		</div>
		<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">
			<div><label class="label" for="kit-font">Headline font</label><select id="kit-font" class="field" :value="b.f" :disabled="k.lock.value.col" @change="k.set({ f: $event.target.value })"><option value="serif">Classic serif</option><option value="modern">Modern sans</option><option value="bold">Bold</option><option value="hand">Handwritten</option></select></div>
			<div><label class="label" for="kit-phone">Phone</label><input id="kit-phone" class="field" type="tel" maxlength="18" placeholder="Shown on posts" :value="b.phone" :disabled="k.lock.value.det" @input="k.set({ phone: $event.target.value })"></div>
		</div>
		<div>
			<div class="label">Photos</div>
			<div class="photos">
				<div v-for="(p, i) in b.photos" :key="i" class="photo"><img :src="p" :alt="`Brand photo ${i + 1}`"><button type="button" :aria-label="`Remove photo ${i + 1}`" @click="k.noPhoto(i)"><Icon name="close" :size="14" bold /></button></div>
				<label class="add"><Icon name="plus" :size="20" />Add<input type="file" multiple accept="image/*" aria-label="Add brand photos" @change="k.photos"></label>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import BrandMark from './BrandMark.vue'
import Icon from './Icon.vue'
const props = defineProps({ k: { type: Object, required: true } })
const b = computed(() => props.k.s.b)
</script>

<style scoped>
.colors { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.colors label { display: flex; flex-direction: column; gap: 6px; padding: 6px 6px 8px; border: 1px solid #CFD1D8; border-radius: 10px; font-size: 14px; cursor: pointer; text-indent: 4px; }
.colors span { position: relative; display: block; height: 44px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(16,17,20,.08); }
.colors input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 10px; }
</style>
