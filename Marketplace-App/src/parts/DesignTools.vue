<template>
	<div v-if="d.src !== undefined" class="soft">This design was made on another device, so its picture cannot be changed here. You can still change the caption, the accounts and the time, or <a href="/new" class="blue">choose another design</a>.</div>
	<div v-else data-keep class="kit" :class="{ phone }">
		<div class="now"><button v-if="ui.adding || piece" type="button" class="back" :aria-label="ui.adding ? 'Close' : `Back to the whole ${what}`" @click="leave"><Icon name="back" :size="18" bold /></button><b aria-live="polite">{{ ui.adding ? 'Add to it' : piece ? on.nameOf(piece) : `Whole ${what}` }}</b>
			<span v-if="piece && !ui.adding" class="end"><button v-if="on.part.deep || on.deep" type="button" class="chip" :aria-pressed="on.deep" @click="on.deep ? on.pick(piece.split('.')[0]) : on.dig()">{{ on.deep ? 'All of it' : 'One part' }}</button><button v-if="on.changed" type="button" class="btn quiet icon" aria-label="Back to how it was" title="Back to how it was" @click="on.reset()"><Icon name="undo" /></button><button v-if="may(text ? 'txt' : 'pic')" type="button" class="btn quiet icon bin" aria-label="Remove" title="Remove" @click="on.drop()"><Icon name="trash" /></button></span>
		</div>

		<div v-if="ui.adding" class="stack">
			<div class="kinds"><button v-if="may('txt')" type="button" class="btn" @click="put('x', { w: 'Your text', b: '#FFFFFF', c: '#101114' })"><Icon name="type" />Text</button><label v-if="may('pic')" class="btn"><Icon name="image" />Picture<input type="file" accept="image/*" aria-label="Add a picture" @change="upload"></label></div>
			<PicTiles v-if="may('pic')" :bg="d.bg" :ac="light" @photo="addPhoto" @drawing="(k) => put('m', { pc: k })" />
		</div>
		<template v-else>
			<div class="tabs" role="group" aria-label="Edit"><button v-for="[k, n, icon] in tabs" :key="k" type="button" :aria-pressed="ui.tab === k" @click="ui.tab = k"><Icon :name="icon" :size="20" />{{ n }}</button></div>
			<p v-if="!open" class="soft" style="display: flex; align-items: center; gap: 8px; margin: 0; min-height: 60px"><Icon name="lock" />Your admin has locked this part of the template.</p>

			<!-- one piece -->
			<div v-else-if="piece" :key="piece + ui.tab" class="stack in">
				<template v-if="ui.tab === 'pic'">
					<template v-if="text">
						<input id="words" class="field" :aria-label="`${on.nameOf(piece)} text`" :maxlength="60" :value="on.words" placeholder="Write something" @input="on.write($event.target.value)">
						<button v-if="write && piece === 'h'" type="button" class="btn all" @click="write"><Icon name="wand" :size="16" />Write it for me</button>
						<div class="fonts" role="group" aria-label="Font"><button v-for="(f, k) in FONTS" :key="k" type="button" :aria-pressed="on.font === k" :aria-label="`${NAMES[k]} font`" @click="on.setFont(k)"><span :style="{ fontFamily: f[0], fontWeight: f[1] }">Ag</span>{{ NAMES[k] }}</button></div>
						<div v-if="(piece === 'h' || piece === 'sub') && may('lay')" class="seg icons" role="group" aria-label="Align" :style="{ '--n': 3, '--i': Math.max(0, ['l', 'm', 'r'].indexOf(d.al)) }"><button v-for="[k, n] in [['l', 'Left'], ['m', 'Centre'], ['r', 'Right']]" :key="k" type="button" :aria-pressed="d.al === k" @click="change({ al: k })">{{ n }}</button></div>
					</template>
					<template v-else-if="piece === 'pic' || piece[0] === 'm'">
						<div v-if="on.part.photo && on.part.free"><div class="label">Cut</div><Seg class="full" :model-value="own.cp ?? 'o'" label="Cut" :options="[['o', 'As it is'], ['s', 'Square'], ['c', 'Round']]" @update:model-value="on.put({ cp: $event === 'o' ? undefined : $event })" /></div>
						<Slide v-if="on.part.photo && on.part.free && own.cp !== 'c'" label="Round corners" :value="own.rd ?? (piece === 'pic' ? 5 : 0)" :max="50" @set="(n) => on.put({ rd: n }, 'corners')" />
						<div><div class="label">Change it to</div><PicTiles :value="piece === 'pic' ? (d.pic === 'photo' ? d.ph : d.pic) : own.ph ?? own.pc" :bg="d.bg" :ac="light" @photo="swapPhoto" @drawing="swapDrawing" /></div>
					</template>
					<p v-else class="soft" style="margin: 0">Drag it on the {{ what }} to move it. Change its colours, place and effects here{{ on.part.deep ? ', or press “One part” to change a part of it' : '' }}.</p>
				</template>
				<template v-else-if="ui.tab === 'color'">
					<template v-if="on.part.photo">
						<div class="looks" role="group" aria-label="Looks"><button v-for="[n, o] in LOOKS" :key="n" type="button" class="tile" :aria-pressed="LIGHT.every(([k, , , , or]) => (own[k] ?? or) === (o[k] ?? or))" @click="on.put({ br: undefined, ct: undefined, sa: undefined, wm: undefined, bu: undefined, ...o })"><span class="sq"><svg viewBox="0 0 100 100" aria-hidden="true" v-html="photoLook(shot, o)" /></span><span>{{ n }}</span></button></div>
						<Slide v-for="[k, n, min, max, or] in LIGHT" :key="k" :label="n" :value="own[k] ?? or" :min="min" :max="max" :unit="or ? '%' : ''" @set="(x) => on.put({ [k]: x === or ? undefined : x }, 'light ' + k)" />
					</template>
					<template v-else>
						<div v-if="on.colors.length"><div class="label">{{ text ? 'Text colour' : 'Colour' }}</div><div v-if="on.colors.length > 1" class="which" role="group" aria-label="Which colour"><button v-for="(c, i) in on.colors.slice(0, 8)" :key="i" type="button" :aria-pressed="which === i" :aria-label="c.name ?? `Colour ${i + 1}`" :style="{ background: c.now }" @click="which = i" /></div><Swatches label="Colour" :value="on.colors[which]?.now" :colors="on.palette" @pick="(c, live) => on.dye(which, c, live && 'any')" /></div>
					</template>
					<div><div class="label">Behind it</div><Swatches label="Background" none="No background" :value="own.b" :colors="on.palette" @pick="(c, live) => on.dye('back', c, live && 'any')" /></div>
				</template>
				<template v-else-if="ui.tab === 'layout'">
					<Slide label="Size" :value="(own.s ?? 1) * 100" :min="20" :max="400" @set="(n) => on.shape({ s: n / 100 })" />
					<Slide label="Turn" :value="own.r ?? 0" :min="-180" :max="180" unit="°" @set="(n) => on.shape({ r: Math.abs(n) < 4 ? 0 : n })" />
					<div class="acts"><button type="button" class="btn" @click="on.centre(true)">Centre across</button><button type="button" class="btn" @click="on.centre(false)">Centre down</button><button type="button" class="btn" :disabled="!on.canGo(1)" @click="on.lift(1)">Bring forward</button><button type="button" class="btn" :disabled="!on.canGo(-1)" @click="on.lift(-1)">Send back</button><button v-if="on.part.flip" type="button" class="btn" :aria-pressed="!!own.fp" @click="on.put({ fp: own.fp ? undefined : 1 })">Mirror</button></div>
				</template>
				<template v-else>
					<Slide label="Transparency" :value="Math.round((1 - (own.o ?? 1)) * 100)" :max="90" @set="(n) => on.put({ o: n ? 1 - n / 100 : undefined }, 'see')" />
					<Slide label="Shadow" :value="own.sd ?? 0" @set="(n) => on.put({ sd: n || undefined }, 'shadow')" />
					<template v-if="text && piece !== 'sk'">
						<Slide label="Outline" :value="own.ol ?? 0" :max="12" unit="" @set="(n) => on.put({ ol: n || undefined }, 'outline')" /><Swatches v-if="own.ol" label="Outline colour" :value="own.oc" :colors="on.palette" @pick="(c, live) => on.put({ oc: c }, live && 'outline colour')" />
						<Slide label="Letter spacing" :value="own.sp ?? 0" :min="-3" :max="16" :step="0.5" unit="" @set="(n) => on.put({ sp: n || undefined }, 'spacing')" />
					</template>
					<template v-if="on.part.photo && on.part.free"><Slide label="Frame" :value="own.fw ?? 0" :max="30" unit="" @set="(n) => on.put({ fw: n || undefined }, 'frame')" /><Swatches v-if="own.fw" label="Frame colour" :value="own.fc ?? '#FFFFFF'" :colors="on.palette" @pick="(c, live) => on.put({ fc: c }, live && 'frame colour')" /></template>
					<div v-if="!text"><div class="label">Blend with what is behind</div><Seg class="full" :model-value="own.bl ?? ''" label="Blend" :options="[['', 'None'], ...Object.entries(BLENDS)]" @update:model-value="on.put({ bl: $event || undefined })" /></div>
				</template>
				<slot name="piece" :id="piece" />
			</div>

			<!-- the whole design -->
			<div v-else :key="'all' + ui.tab" class="stack in">
				<template v-if="ui.tab === 'color'">
					<div class="two"><button v-for="c in COLORS" :key="c.name" type="button" class="pal" :aria-pressed="same(c.v)" :aria-label="`${c.name}, ${c.note}`" @click="setColors(c.v)"><span class="aa" :style="{ background: c.v[0], color: c.v[1] }">Aa<i :style="{ background: c.v[2] }" /></span><span class="cap"><span>{{ c.name }}<small>{{ c.note }}</small></span><Icon v-if="same(c.v)" name="check" bold style="color: #2152F3" /></span></button></div>
					<div><div class="label">Your own, for the whole {{ what }}</div><Colors :value="[d.bg, d.tx, d.ac]" @change="setColors" /></div>
				</template>
				<template v-else-if="ui.tab === 'pic'">
					<PicTiles :value="d.art ? 'art' : d.pic === 'photo' ? d.ph : d.pic" :bg="d.bg" :ac="light" @photo="(p) => set('photo', p)" @drawing="(k) => set(k)">
						<button v-for="[k, n] in [...(d.tpl ? [['art', 'Original']] : []), ['none', 'None']]" :key="k" type="button" class="tile" :aria-pressed="k === 'art' ? !!d.art : !d.art && d.pic === k" :aria-label="`${n} picture`" @click="set(k)"><span class="sq"><Icon v-if="k === 'none'" name="close" :size="22" /><Design v-else :d="{ ...d, e: null, ov: null, art: d.tpl }" square style="width: 100%" /></span><span>{{ n }}</span></button>
					</PicTiles>
					<Slide v-if="!d.art && d.pic !== 'none'" label="Picture size" :value="d.pz ?? 100" :min="70" :max="130" :step="5" @set="(n) => change({ pz: n })" />
				</template>
				<template v-else-if="ui.tab === 'layout'">
					<div><div class="label">Layout</div><div class="tiles four"><button v-for="[k, n] in LAYOUTS" :key="k" type="button" class="tile" :aria-label="`${n} layout`" :aria-pressed="k === 'art' ? !!d.art : !d.art && d.ly === k" @click="layout(k)"><span class="sq"><Design :d="{ ...d, e: null, ov: null, ...(k === 'art' ? { art: d.tpl } : { art: '', ft: d.ft || 'serif', ly: k, al: k === 'stack' ? 'm' : 'l' }) }" square style="width: 100%" /></span><span>{{ n }}</span></button></div></div>
					<div v-if="!d.sc"><div class="label">Shape</div><Seg class="full" :model-value="d.ra" label="Shape" :options="[['1:1', 'Square 1:1'], ['4:5', 'Portrait 4:5'], ...(d.art ? [] : [['16:9', 'Wide 16:9']])]" @update:model-value="change({ ra: $event })" /></div>
				</template>
				<template v-else>
					<div><div class="label">Overlay</div><div class="tiles four"><button v-for="(n, k) in { '': 'None', ...OVERLAYS }" :key="k" type="button" class="tile" :aria-pressed="(d.ov?.k ?? '') === k" :aria-label="`${n} overlay`" @click="cover(k)"><span class="sq"><Icon v-if="!k" name="close" :size="22" /><Design v-else :d="{ ...d, e: null, sk: 0, ov: { k, c: d.ov?.c ?? shade, o: d.ov?.o ?? 0.5 } }" square style="width: 100%" /></span><span>{{ n }}</span></button></div></div>
					<template v-if="d.ov"><Slide label="Strength" :value="Math.round((d.ov.o ?? 0.5) * 100)" :min="5" @set="(n) => change({ ov: { ...d.ov, o: n / 100 } }, 'overlay')" /><Swatches label="Overlay colour" :value="d.ov.c" :colors="colors" @pick="(c, live) => change({ ov: { ...d.ov, c } }, live && 'overlay colour')" /></template>
					<div><div class="label">Sticker</div><Seg class="full" :model-value="d.sk" label="Sticker" :options="[[0, 'None'], [1, 'New'], [2, '20% off'], [3, 'Today only']]" @update:model-value="change({ sk: $event })" /></div>
					<div><button type="button" class="switch" role="switch" :aria-checked="!!d.br" @click="change({ br: !d.br })">Border</button><button type="button" class="switch" role="switch" :aria-checked="!!d.nm" style="border-top: 1px solid #E3E4E9" @click="change({ nm: !d.nm })">Business name and logo</button></div>
				</template>
				<slot name="whole" :tab="ui.tab" />
			</div>
		</template>

		<form class="askbar" @submit.prevent="ui.ask.trim() && work.ask(ui.ask)"><input v-model="ui.ask" class="field" aria-label="Ask for a change" :placeholder="phone ? 'Ask for a change' : 'Ask for a change, such as: make the text bigger'" @input="ui.note = ''"><button class="btn"><Icon name="wand" :size="16" />Change</button></form>
		<div class="chips" style="margin-top: 10px"><button v-for="q in chips" :key="q" type="button" class="chip" @click="work.ask(q)">{{ q }}</button></div>
		<div v-if="ui.note" role="status" class="soft" style="margin-top: 8px">{{ ui.note }}</div>
	</div>
</template>

<script setup>
// The options for a design. They follow what is selected on it: a text, a picture, or the whole of it. `on` is the Stage it is selected on, and `work` the desk it is changed at.
import { computed, nextTick, ref, watch } from 'vue'
import { oops } from '../actions'
import { BLENDS, FONTS, OVERLAYS, ink, photoLook } from '../design'
import { post } from '../editor'
import { readPicture } from '../images'
import { brandOf } from '../store'
import Colors from './Colors.vue'
import Design from './Design.vue'
import Icon from './Icon.vue'
import PicTiles from './PicTiles.vue'
import Seg from './Seg.vue'
import Slide from './Slide.vue'
import Swatches from './Swatches.vue'

const props = defineProps({ phone: Boolean, on: Object, work: { type: Object, default: () => post }, what: { type: String, default: 'post' }, write: Function, chips: { type: Array, default: () => ['Bigger text', 'Smaller text', 'Centre it', 'Brand colours', 'Add a border'] } })
const { d, change, may, ui, original, branded, setColors, layout, picture } = props.work
const NAMES = { serif: 'Classic', modern: 'Modern', bold: 'Bold', hand: 'Script' }
const which = ref(0)
/* ---------- what is selected ---------- */
const piece = computed(() => (props.on?.sel && props.on.sel !== 'bg' ? props.on.sel : ''))
const text = computed(() => !!piece.value && props.on.words !== null)
const own = computed(() => props.on?.own ?? {})
const kind = computed(() => (!piece.value ? (props.on?.sel ? 'bg' : '') : text.value ? 'text' : props.on.part.photo ? 'photo' : 'drawing'))
const tabs = computed(() => [text.value ? ['pic', 'Text', 'type'] : ['pic', 'Picture', 'image'], kind.value === 'photo' ? ['color', 'Light', 'settings'] : ['color', 'Colours', 'drop'], ['layout', piece.value ? 'Place' : 'Layout', 'crop'], ['fx', 'Effects', 'wand']])
const open = computed(() => may({ pic: text.value ? 'txt' : 'pic', color: 'col', layout: 'lay', fx: 'extra' }[ui.tab]))
watch(() => [piece.value, kind.value], ([id, now], [, was]) => { which.value = 0; if (props.on?.sel) ui.adding = false; if (now === 'bg') ui.tab = 'color'; else if (id && now !== was) ui.tab = 'pic' })
const leave = () => { if (ui.adding) ui.adding = false; else props.on.pick('') }
const pickSoon = (id) => nextTick(() => props.on?.pick(id))
/* ---------- colours ---------- */
const COLORS = computed(() => [...(original.value ? [{ name: 'Original', note: d.value.tpl ? 'Template' : 'As it was made', v: original.value }] : []), { name: 'Brand', note: brandOf().name, v: branded.value }])
const same = (c) => c[0] === d.value.bg && c[1] === d.value.tx && c[2] === d.value.ac
/** A colour that can be seen on the background. */
const light = computed(() => (ink(d.value.bg) === ink(d.value.ac) ? d.value.ac : d.value.tx))
const shade = computed(() => (ink(d.value.tx) === '#101114' ? '#0A0F1C' : '#FFFFFF'))
const colors = computed(() => [...new Set(['#0A0F1C', '#FFFFFF', d.value.bg, d.value.ac, ...brandOf().c, '#E5344A', '#F2701D', '#FFC21A', '#12B76A', '#0B7F78', '#7A2BD1', '#E3127E'].map((c) => (c ?? '').toUpperCase()))].filter(Boolean))
const cover = (k) => change({ ov: k ? { c: shade.value, o: 0.5, ...d.value.ov, k } : null })
/* ---------- pictures ---------- */
/** Changes the picture of the design and selects it, so its own options come up. */
function set(k, photo) { if (picture(k, photo) === false) return; if (!['art', 'none'].includes(k)) pickSoon('pic') }
const shapeOf = (src) => new Promise((done) => { const el = new Image(); el.onload = () => done(Math.round(el.naturalWidth / el.naturalHeight * 1000) / 1000 || 1); el.onerror = () => done(1); el.src = src })
const put = (type, o) => { const id = props.work.add(type, o); if (!id) return; ui.adding = false; pickSoon(id); if (type === 'x') setTimeout(() => { const el = document.getElementById('words'); el?.focus({ preventScroll: true }); el?.select() }, 60) }
const addPhoto = async (src) => put('m', { ph: src, ar: await shapeOf(src) })
async function upload(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { await addPhoto(await readPicture(file, 1200, file.type === 'image/png' || file.type === 'image/svg+xml')) } catch (error) { oops(error) } }
async function swapPhoto(src) { if (piece.value === 'pic') return set('photo', src); const id = piece.value, ar = await shapeOf(src); if (id === piece.value) props.on.put({ ph: src, ar, pc: undefined, k: undefined }) }
function swapDrawing(k) { if (piece.value === 'pic') set(k); else props.on.put({ pc: k, ph: undefined, ar: undefined, k: undefined }) }
const shot = computed(() => (piece.value === 'pic' ? d.value.ph : own.value.ph))
const LIGHT = [['br', 'Brightness', 40, 160, 100], ['ct', 'Contrast', 40, 160, 100], ['sa', 'Colour', 0, 200, 100], ['wm', 'Warmth', -50, 50, 0], ['bu', 'Blur', 0, 20, 0]]
const LOOKS = [['As it is', {}], ['Vivid', { ct: 112, sa: 145 }], ['Warm', { br: 104, wm: 28 }], ['Cool', { ct: 105, wm: -28 }], ['Grey', { sa: 0 }], ['Film', { br: 108, ct: 82, sa: 72, wm: 12 }], ['Strong', { ct: 140, sa: 0 }], ['Soft', { br: 110, ct: 84, bu: 1 }]]
const LAYOUTS = computed(() => [...(d.value.tpl ? [['art', 'Original']] : []), ['classic', 'Classic'], ['stack', 'Centred'], ['band', d.value.sc && parseInt(d.value.ra) === 16 ? 'Split' : 'Banner'], ...(d.value.sc ? [] : [['side', 'Split']]), ...(d.value.pic === 'photo' && !d.value.film ? [['full', 'Full photo']] : d.value.film ? [['full', 'Below']] : [])])
</script>

<style scoped>
.now { display: flex; align-items: center; gap: 8px; min-height: 48px; } .now b { font-weight: 600; font-size: 16px; } .phone .now b { font-family: var(--display); font-size: 18px; font-weight: 700; } .now .end { display: inline-flex; align-items: center; gap: 4px; } .back { flex: none; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative; } .back::after { content: ''; position: absolute; inset: -4px; } .bin { color: #C81E2F; } .chip[aria-pressed="true"] { background: #EDF1FF; color: #1B43C9; }
.kinds { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .kinds .btn { position: relative; min-height: 54px; } .kinds input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0; } .kinds label:has(:focus-visible) { outline: 2px solid #2152F3; outline-offset: 2px; }
.two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .pal { padding: 8px; border: 1px solid #E3E4E9; border-radius: 14px; background: #fff; color: #101114; font-weight: 600; font-size: 14px; line-height: 1.35; text-align: left; cursor: pointer; } .pal[aria-pressed="true"] { box-shadow: inset 0 0 0 2px #2152F3; }
.aa { height: 68px; display: flex; align-items: center; justify-content: center; gap: 10px; border-radius: 9px; font: 400 34px 'Instrument Serif', Georgia, serif; } .aa i { width: 18px; height: 18px; border-radius: 99px; } .cap { display: flex; align-items: center; justify-content: space-between; min-height: 44px; margin-top: 8px; padding: 0 4px; } small { display: block; font-weight: 400; font-size: 13px; color: #5A5E69; overflow: hidden; text-overflow: ellipsis; }
.four { grid-template-columns: repeat(4, minmax(0, 1fr)); } .tile .sq { height: auto; aspect-ratio: 1; } .looks { display: flex; gap: 10px; overflow-x: auto; margin: 0 -4px; padding: 3px 4px 6px; scrollbar-width: none; } .looks .tile { flex: 0 0 68px; } .looks svg { width: 100%; height: 100%; }
.full, .seg { display: flex; } .full :deep(button), .full button, .icons button { flex: 1; display: flex; align-items: center; justify-content: center; }
.which { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; } .which button { width: 44px; height: 32px; padding: 0; border: 2px solid #fff; border-radius: 9px; box-shadow: 0 0 0 1px #C5C9D3; cursor: pointer; } .which [aria-pressed="true"] { box-shadow: 0 0 0 2.5px #2152F3; }
.fonts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; } .fonts button { min-height: 66px; padding: 0; border: 1px solid #D9DCE5; border-radius: 12px; background: #fff; color: #101114; font-size: 13px; cursor: pointer; } .fonts span { display: block; font-size: 24px; line-height: 1.25; } .fonts [aria-pressed="true"] { border-color: #2152F3; box-shadow: 0 0 0 1px #2152F3; }
.acts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .acts .btn { justify-content: center; padding: 0 8px; } .acts [aria-pressed="true"] { background: #EDF1FF; color: #1B43C9; }
.askbar { display: flex; gap: 8px; margin-top: 20px; padding-top: 18px; border-top: 1px solid #E3E4E9; } .askbar .field { flex: 1; min-width: 0; }
.tabs { display: grid; grid-template-columns: repeat(4, 1fr); margin-bottom: 16px; border-bottom: 1px solid #E3E4E9; } .tabs button { min-height: 58px; padding: 0; border: 0; background: none; color: #5A5E69; font-weight: 500; font-size: 13px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; cursor: pointer; } .tabs [aria-pressed="true"] { color: #1B43C9; box-shadow: inset 0 -2px 0 #2152F3; }
@media (prefers-reduced-motion: no-preference) { .in { animation: in .22s cubic-bezier(.2, .8, .3, 1); } @keyframes in { from { opacity: 0; transform: translateY(8px); } } }
</style>
