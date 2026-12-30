<template>
	<div v-if="d.src !== undefined" class="soft">This design was made on another device, so its picture cannot be changed here. You can still change the caption, the accounts and the time, or <a href="/new" class="blue">choose another design</a>.</div>
	<div v-else>
		<div v-if="!phone" style="margin-bottom: 18px"><Seg v-model="ui.tab" label="Edit" :options="TABS.map(([k, n]) => [k, n])" /></div>
		<div v-else class="tabs" role="group" aria-label="Edit"><button v-for="[k, n, icon] in TABS" :key="k" type="button" :aria-pressed="ui.tab === k" @click="ui.tab = k"><Icon :name="icon" :size="20" />{{ n }}</button></div>

		<p v-if="!may(ui.tab === 'color' ? 'col' : ui.tab === 'layout' ? 'lay' : ui.tab)" class="soft" style="display: flex; align-items: center; gap: 8px; margin: 0; min-height: 60px"><Icon name="lock" />Your admin has locked this part of the template.</p>
		<div v-else-if="ui.tab === 'color'" class="stack">
			<div class="two"><button v-for="c in COLORS" :key="c.name" type="button" class="pal" :aria-pressed="same(c.v)" :aria-label="`${c.name}, ${c.note}`" @click="setColors(c.v)"><span class="aa" :style="{ background: c.v[0], color: c.v[1] }">Aa<i :style="{ background: c.v[2] }" /></span><span class="cap"><span>{{ c.name }}<small>{{ c.note }}</small></span><Icon v-if="same(c.v)" name="check" bold style="color: #2152F3" /></span></button></div>
			<div><div class="label">Your own, for the whole post</div><Colors :value="[d.bg, d.tx, d.ac]" @change="setColors" /></div>
		</div>
		<div v-else-if="ui.tab === 'pic'" class="stack">
			<div class="tiles four">
				<button v-for="[k, n] in PICTURES" :key="k" type="button" class="tile" :aria-pressed="k === 'art' ? !!d.art : !d.art && d.pic === k" :aria-label="`${n} picture`" @click="picture(k)"><span class="sq"><Icon v-if="k === 'none'" name="close" :size="22" /><Design v-else :d="{ ...d, e: null, ...thumb(k) }" square style="width: 100%" /></span><span>{{ n }}</span></button>
				<button v-for="(p, i) in photos" :key="'p' + i" type="button" class="tile" :aria-pressed="!d.art && d.pic === 'photo' && d.ph === p" :aria-label="`Photo ${i + 1}`" @click="picture('photo', p)"><span class="sq"><img :src="p" alt=""></span><span>Photo {{ i + 1 }}</span></button>
			</div>
			<label class="btn all"><Icon name="image" :size="17" />Add your photo<input type="file" accept="image/*" aria-label="Add your photo" @change="photo"></label>
			<div v-if="!d.art && d.pic !== 'none'"><label class="label line" for="pz">Picture size<span class="soft">{{ d.pz }}%</span></label><input id="pz" type="range" min="70" max="130" step="5" :value="d.pz" @input="change({ pz: +$event.target.value })"></div>
		</div>
		<div v-else-if="ui.tab === 'layout'" class="stack">
			<div><div class="label">Layout</div><div class="tiles four"><button v-for="[k, n] in LAYOUTS" :key="k" type="button" class="tile" :aria-label="`${n} layout`" :aria-pressed="k === 'art' ? !!d.art : !d.art && d.ly === k" @click="layout(k)"><span class="sq"><Design :d="{ ...d, e: null, ...(k === 'art' ? { art: d.tpl } : { art: '', ft: d.ft || 'serif', ly: k, al: k === 'stack' ? 'm' : 'l' }) }" square style="width: 100%" /></span><span>{{ n }}</span></button></div></div>
			<div><div class="label">Shape</div><Seg class="full" :model-value="d.ra" label="Shape" :options="[['1:1', 'Square 1:1'], ['4:5', 'Portrait 4:5'], ...(d.art ? [] : [['16:9', 'Wide 16:9']])]" @update:model-value="change({ ra: $event })" /></div>
		</div>
		<div v-else>
			<div class="label">Sticker</div><Seg class="full" :model-value="d.sk" label="Sticker" :options="[[0, 'None'], [1, 'New'], [2, '20% off'], [3, 'Today only']]" @update:model-value="change({ sk: $event })" />
			<div style="margin-top: 14px"><button type="button" class="switch" role="switch" :aria-checked="d.nm" @click="change({ nm: !d.nm })">Business name and logo</button><button type="button" class="switch" role="switch" :aria-checked="d.br" style="border-top: 1px solid #E3E4E9" @click="change({ br: !d.br })">Border</button></div>
		</div>

		<form class="askbar" @submit.prevent="ui.ask.trim() && ask(ui.ask)"><input v-model="ui.ask" class="field" aria-label="Ask for a change" :placeholder="phone ? 'Ask for a change' : 'Ask for a change, such as: make the text bigger'" @input="ui.note = ''"><button class="btn"><Icon name="wand" :size="16" />Change</button></form>
		<div class="chips" style="margin-top: 10px"><button v-for="q in ['Bigger text', 'Smaller text', 'Centre it', 'Brand colours', 'Add a border']" :key="q" type="button" class="chip" @click="ask(q)">{{ q }}</button></div>
		<div v-if="ui.note" role="status" class="soft" style="margin-top: 8px">{{ ui.note }}</div>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { ask, branded, change, d, layout, may, original, photo, picture, setColors, ui } from '../editor'
import { brandOf } from '../store'
import Colors from './Colors.vue'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Seg from './Seg.vue'

defineProps({ phone: Boolean })
const TABS = [['color', 'Colours', 'drop'], ['pic', 'Picture', 'image'], ['layout', 'Layout', 'crop'], ['extra', 'Extras', 'tag']]
const COLORS = computed(() => [...(original.value ? [{ name: 'Original', note: d.value.tpl ? 'Template' : 'As it was made', v: original.value }] : []), { name: 'Brand', note: brandOf().name, v: branded.value }])
const same = (c) => c[0] === d.value.bg && c[1] === d.value.tx && c[2] === d.value.ac
const PICTURES = computed(() => [...(d.value.tpl ? [['art', 'Original']] : []), ['buns', 'Plants'], ['cup', 'Music'], ['cake', 'Pots'], ['mic', 'Microphone'], ['friends', 'Friends'], ['shape', 'Shape'], ['none', 'None']])
const thumb = (k) => (k === 'art' ? { art: d.value.tpl } : { art: '', h: '', sub: '', nm: false, br: false, sk: 0, ra: '1:1', ly: 'stack', pz: 100, pic: k })
const photos = computed(() => { const own = brandOf().photos ?? []; return d.value.ph && !own.includes(d.value.ph) ? [d.value.ph, ...own] : own })
const LAYOUTS = computed(() => [...(d.value.tpl ? [['art', 'Original']] : []), ['classic', 'Classic'], ['stack', 'Centred'], ['band', 'Banner'], ['side', 'Split'], ...(d.value.pic === 'photo' ? [['full', 'Full photo']] : [])])
</script>

<style scoped>
.two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .pal { padding: 8px; border: 1px solid #E3E4E9; border-radius: 14px; background: #fff; color: #101114; font-weight: 600; font-size: 14px; line-height: 1.35; text-align: left; cursor: pointer; } .pal[aria-pressed="true"] { box-shadow: inset 0 0 0 2px #2152F3; }
.aa { height: 68px; display: flex; align-items: center; justify-content: center; gap: 10px; border-radius: 9px; font: 400 34px 'Instrument Serif', Georgia, serif; } .aa i { width: 18px; height: 18px; border-radius: 99px; } .cap { display: flex; align-items: center; justify-content: space-between; min-height: 44px; margin-top: 8px; padding: 0 4px; } small { display: block; font-weight: 400; font-size: 13px; color: #5A5E69; overflow: hidden; text-overflow: ellipsis; }
.four { grid-template-columns: repeat(4, minmax(0, 1fr)); } .tile .sq { height: auto; aspect-ratio: 1; } .sq img { width: 100%; height: 100%; object-fit: cover; } .line { display: flex; justify-content: space-between; } .line .soft { font-weight: 400; }
.full { display: flex; } .full :deep(button), .full button { flex: 1; display: flex; align-items: center; justify-content: center; }
.askbar { display: flex; gap: 8px; margin-top: 20px; padding-top: 18px; border-top: 1px solid #E3E4E9; } .askbar .field { flex: 1; min-width: 0; }
.tabs { display: grid; grid-template-columns: repeat(4, 1fr); margin-bottom: 16px; border-bottom: 1px solid #E3E4E9; } .tabs button { min-height: 58px; padding: 0; border: 0; background: none; color: #5A5E69; font-weight: 500; font-size: 13px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; cursor: pointer; } .tabs [aria-pressed="true"] { color: #1B43C9; box-shadow: inset 0 -2px 0 #2152F3; }
</style>
