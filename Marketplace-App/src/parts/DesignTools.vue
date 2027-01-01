<template>
	<div v-if="d.src !== undefined" class="soft">This design was made on another device, so its picture cannot be changed here. You can still change the caption, the accounts and the time, or <a href="/new" class="blue">choose another design</a>.</div>
	<div v-else data-keep class="kit" :class="{ phone }">
		<!-- what is selected -->
		<template v-if="piece">
			<div v-if="text && may('txt')" class="words"><input id="words" class="field" autocomplete="off" :aria-label="`${on.nameOf(piece)} text`" :maxlength="piece === 'h' || piece === 'sub' ? 40 : 60" :value="on.words" placeholder="Write something" @input="on.write($event.target.value)" @keydown.enter="on.pick('')" @keydown.esc="on.pick('')"><button v-if="write && piece === 'h'" type="button" class="btn quiet icon" aria-label="Write it for me" title="Write it for me" @click="write"><Icon name="wand" /></button></div>
			<div class="row" role="toolbar" :aria-label="on.nameOf(piece)">
				<button v-if="colors.length && may('col')" type="button" class="tool" :aria-expanded="open === 'color'" @click="flip('color')"><i class="dot" :style="{ background: colors[which]?.now }" /><span>Colour</span></button>
				<button v-if="text && may('txt') && piece !== 'sk'" type="button" class="tool" :aria-expanded="open === 'font'" @click="flip('font')"><Icon name="type" /><span>Font</span></button>
				<button v-if="changeable" type="button" class="tool" @click="choosing = 'Replace image'"><Icon name="image" /><span>Replace</span></button>
				<template v-if="on.free"><button type="button" class="tool" aria-label="Smaller" @click="on.scale(1 / 1.1)"><b class="sign">−</b><span>Smaller</span></button><button type="button" class="tool" aria-label="Bigger" @click="on.scale(1.1)"><b class="sign">+</b><span>Bigger</span></button></template>
				<button v-if="may(text ? 'txt' : 'pic')" type="button" class="tool bin" @click="on.drop()"><Icon name="trash" /><span>Delete</span></button>
				<span v-if="!on.free && !may(text ? 'txt' : 'pic') && !(colors.length && may('col'))" class="soft lock"><Icon name="lock" :size="16" />Your admin has locked this part.</span>
			</div>
			<div v-if="open === 'color' && colors.length" class="more in">
				<div v-if="colors.length > 1" class="which" role="group" aria-label="Which colour"><button v-for="(c, i) in colors" :key="i" type="button" :aria-pressed="which === i" :aria-label="c.name ?? `Colour ${i + 1}`" :style="{ background: c.now }" @click="which = i" /></div>
				<Swatches label="Colour" :value="colors[which]?.now" :colors="on.palette" @pick="(c, live) => on.dye(which, c, live && 'any')" />
			</div>
			<div v-else-if="open === 'font'" class="more fonts in" role="group" aria-label="Font"><button v-for="(f, k) in FONTS" :key="k" type="button" :aria-pressed="on.font === k" :aria-label="`${NAMES[k]} font`" :style="{ fontFamily: f[0], fontWeight: f[1] }" @click="on.setFont(k)">{{ NAMES[k] }}</button></div>
			<div v-if="$slots.piece" class="extra"><slot name="piece" :id="piece" /></div>
		</template>

		<!-- the whole design -->
		<template v-else>
			<div class="row" role="toolbar" aria-label="The whole design">
				<div v-if="may('txt') || may('pic')" ref="adder" class="adder" @keydown.esc.stop="adding = false">
					<button type="button" class="tool" aria-haspopup="true" :aria-expanded="adding" @click="drop"><Icon name="plus" bold /><span>Add<Icon name="next" :size="12" bold class="chev" /></span></button>
					<div v-if="adding" class="menu in" :class="{ up }" role="group" aria-label="Add">
						<button v-if="may('txt')" type="button" @click="addText"><Icon name="type" />Text</button>
						<button v-if="may('pic')" type="button" @click="adding = false; choosing = 'Add image'"><Icon name="image" />Image</button>
					</div>
				</div>
				<button v-if="behind && may('pic')" type="button" class="tool" @click="choosing = 'Change photo'"><Icon name="image" /><span>Change photo</span></button>
				<button v-if="may('col')" type="button" class="tool" :aria-expanded="open === 'color'" @click="flip('color')"><i class="dot" :style="{ background: d.bg }" /><span>Colours</span></button>
				<slot name="row" />
			</div>
			<div v-if="open === 'color' && may('col')" class="more in">
				<div class="looks" role="group" aria-label="Colours"><button v-for="(c, i) in ways" :key="i" type="button" :aria-pressed="same(c)" :aria-label="i || !original ? `Colours ${i + 1}` : 'Original colours'" @click="work.setColors(c)"><Design :d="{ ...d, ...inColors(c) }" square /></button><label class="any" title="Another background"><input type="color" :value="d.bg" aria-label="Another background" @input="other($event.target.value.toUpperCase())"></label></div>
				<div v-if="$slots.colors" class="extra"><slot name="colors" /></div>
			</div>
			<p v-else class="soft hint">{{ !['txt', 'pic', 'col', 'lay'].some(may) ? 'Your admin has locked this design.' : `${phone ? 'Tap' : 'Click'} anything on the design to change it.` }}</p>
		</template>
		<PicBox v-if="choosing" :title="choosing" :phone="phone" :bg="d.bg" :ac="light" :only="choosing === 'Change photo'" @close="choosing = ''" @file="file($event, chosen)" @photo="chosen" @drawing="(k) => chosen('', k)" />
	</div>
</template>

<script setup>
// One short row of tools under a design, for what is selected on it: a text, a picture, or nothing, which is the whole of it.
// `on` is the Stage it is selected on, and `work` the desk it is changed at.
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { oops } from '../actions'
import { looks } from '../create'
import { FONTS, fitted, ink } from '../design'
import { post } from '../editor'
import { readPicture } from '../images'
import Design from './Design.vue'
import Icon from './Icon.vue'
import PicBox from './PicBox.vue'
import Swatches from './Swatches.vue'

const props = defineProps({ phone: Boolean, on: Object, work: { type: Object, default: () => post }, write: Function })
const { d, may, original } = props.work
const NAMES = { serif: 'Classic', modern: 'Modern', bold: 'Bold', hand: 'Script' }
const open = ref(''), which = ref(0)
/** The menu under "Add": a text or an image. A press anywhere else closes it. */
const adding = ref(false), adder = ref()
/** It opens down, or up where there is no room below. */
const up = ref(false)
function drop() { up.value = innerHeight - adder.value.getBoundingClientRect().bottom < (props.phone ? 210 : 120); adding.value = !adding.value }
const away = (event) => { if (!adder.value?.contains(event.target)) adding.value = false }
watch(adding, (on) => (on ? document.addEventListener('pointerdown', away) : document.removeEventListener('pointerdown', away)))
onBeforeUnmount(() => document.removeEventListener('pointerdown', away))
const flip = (name) => { open.value = open.value === name ? '' : name }

/* ---------- what is selected ---------- */
const piece = computed(() => (props.on?.sel && props.on.sel !== 'bg' ? props.on.sel : ''))
const text = computed(() => !!piece.value && props.on.words !== null)
const colors = computed(() => (props.on.part.photo ? [] : props.on.colors.slice(0, 4)))
watch(() => props.on?.sel, (id) => { which.value = 0; adding.value = false; open.value = id === 'bg' ? 'color' : '' })
const pickSoon = (id) => nextTick(() => props.on?.pick(id))

/* ---------- colours of the whole ---------- */
/** The colours it came with, and the brand's own in a few ways. */
const ways = computed(() => { const all = [...(original.value ? [original.value] : []), ...looks()]; return all.filter((c, i) => all.findIndex((x) => x.join() === c.join()) === i) })
const inColors = ([bg, tx, ac]) => fitted(d.value, { bg, tx, ac })
const same = (c) => c[0] === d.value.bg && c[1] === d.value.tx && c[2] === d.value.ac
/** Any other background: the words on it turn black or white, so that they can be read. */
const other = (c) => props.work.setColors([c, ink(c), ink(d.value.ac) === ink(c) ? d.value.ac : ink(c)])

/* ---------- texts and pictures ---------- */
/** The picker is open, and this is its title. */
const choosing = ref('')
/** A colour that can be seen on the background. */
const light = computed(() => (ink(d.value.bg) === ink(d.value.ac) ? d.value.ac : d.value.tx))
/** What was picked, a photo or a drawing: it takes the place of the selected picture, or is added. */
async function chosen(src, drawing) { const back = choosing.value === 'Change photo'; choosing.value = ''; try { await (back ? props.work.swap(src) : piece.value ? swap(src, drawing) : drawing ? put('m', { pc: drawing }) : addPhoto(src)) } catch (error) { oops(error) } }
/** The photo behind everything. It cannot be selected by itself. */
const behind = computed(() => d.value.art === 'kit' && d.value.kit.background.type === 'picture')
const changeable = computed(() => may('pic') && (piece.value === 'pic' || piece.value[0] === 'm') && !d.value.film)
const put = (kind, o, more) => { const id = props.work.add(kind, o, more); if (id) pickSoon(id); return id }
/** A new text is in the colour of the words, unless it could not be read where it starts. */
function addText() { const at = ink(props.on.ground() || '#000000'), c = ink(d.value.tx) === at ? at : d.value.tx; if (put('x', { w: 'Your text', c })) setTimeout(() => { const el = document.getElementById('words'); el?.focus({ preventScroll: true }); el?.select() }, 60) }
const shapeOf = (src) => new Promise((done) => { const el = new Image(); el.onload = () => done(Math.round(el.naturalWidth / el.naturalHeight * 1000) / 1000 || 1); el.onerror = () => done(1); el.src = src })
const addPhoto = async (src) => put('m', { ph: src, ar: await shapeOf(src) })
async function swap(src, drawing) {
	const id = piece.value, at = props.on.spot()
	if (id === 'pic' && props.work.slot(drawing)) return props.work.swap(src, drawing)
	const ar = drawing ? undefined : await shapeOf(src)
	if (id !== piece.value) return
	const now = { ph: src || undefined, ar, pc: drawing, k: undefined }
	if (id !== 'pic') return props.on.put(now)
	// The picture of a template: the new one takes its place, and everything else stays as it is.
	const w = drawing ? 140 : 180 * Math.min(1.25, Math.sqrt(Math.max(0.3, Math.min(3.5, ar)))), s = at ? Math.min(at.w / w, at.h / (w / (ar ?? 1))) : 1
	put('m', { ...(drawing ? { pc: drawing } : { ph: src, ar }), ...(at && { s, x: at.x - s * at.W / 2, y: at.y - s * at.H / 2 }) }, { pic: { ...props.on.own, hide: true } })
}
async function file(event, then) { const one = event.target.files[0]; event.target.value = ''; adding.value = false; if (one) try { await then(await readPicture(one, 1200, one.type === 'image/png' || one.type === 'image/svg+xml')) } catch (error) { oops(error) } }
</script>

<style scoped>
.words { display: flex; gap: 6px; margin-bottom: 8px; } .words .field { flex: 1; min-width: 0; }
.row { display: flex; justify-content: center; gap: 4px; } .phone .row { justify-content: space-around; gap: 0; }
.tool { position: relative; min-width: 66px; min-height: 52px; padding: 6px 8px; box-sizing: border-box; border: 0; border-radius: 10px; background: none; color: #101114; font: 500 12.5px 'Geist', 'Inter', system-ui, sans-serif; line-height: 1.2; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 4px; white-space: nowrap; text-decoration: none; cursor: pointer; } .tool:hover { background: #F1F2F6; } .tool[aria-expanded="true"] { background: #EDF1FF; color: #1B43C9; } .tool:has(:focus-visible) { outline: 2px solid #2152F3; }
.phone .tool { flex: 1 1 0; min-width: 0; padding: 6px 2px; } .tool input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0; } .bin { color: #C81E2F; } .bin:hover { background: #FFE9EA; }
.adder { position: relative; display: flex; } .phone .adder { flex: 1 1 0; } .adder .tool span { display: inline-flex; align-items: center; gap: 3px; }
.menu { position: absolute; z-index: 20; left: 50%; top: calc(100% + 6px); width: 150px; margin-left: -75px; box-sizing: border-box; padding: 6px; border: 1px solid #E3E4E9; border-radius: 14px; background: #fff; box-shadow: 0 18px 44px -12px rgba(16,17,20,.42); } .menu.up { top: auto; bottom: calc(100% + 6px); } .phone .menu { left: 0; margin-left: 0; } .chev { transform: rotate(90deg); }
.menu button, .menu label { position: relative; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 40px; box-sizing: border-box; padding: 0 10px; border: 0; border-radius: 9px; background: none; color: #101114; font: 500 14px 'Geist', 'Inter', system-ui, sans-serif; text-align: left; cursor: pointer; } .phone .menu button, .phone .menu label { min-height: 46px; font-size: 15px; } .menu button:hover, .menu label:hover { background: #F1F2F6; } .menu input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0; } .menu label:has(:focus-visible) { outline: 2px solid #2152F3; }
.dot { width: 20px; height: 20px; box-sizing: border-box; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px #C5C9D3; } .sign { height: 20px; font-size: 24px; font-weight: 400; line-height: 18px; } .lock { display: flex; align-items: center; gap: 8px; min-height: 52px; }
.more { margin-top: 10px; padding-top: 12px; border-top: 1px solid #E9EBF0; } .more :deep(.pal) { justify-content: center; padding: 0; background: none; } .hint { margin: 8px 0 0; text-align: center; font-size: 13px; }
.extra { margin-top: 10px; } .extra:empty { display: none; }
.which { display: flex; justify-content: center; gap: 8px; margin-bottom: 12px; } .which button { width: 44px; height: 30px; padding: 0; border: 2px solid #fff; border-radius: 9px; box-shadow: 0 0 0 1px #C5C9D3; cursor: pointer; } .which [aria-pressed="true"] { box-shadow: 0 0 0 2.5px #2152F3; }
.fonts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; } .fonts button { min-height: 44px; padding: 0; border: 1px solid #D9DCE5; border-radius: 10px; background: #fff; color: #101114; font-size: 17px; cursor: pointer; } .fonts [aria-pressed="true"] { border-color: #2152F3; box-shadow: 0 0 0 1px #2152F3; }
.looks { display: flex; justify-content: safe center; align-items: center; gap: 10px; overflow-x: auto; margin: 0 -4px; padding: 4px; scrollbar-width: none; } .looks button { flex: 0 0 60px; width: 60px; height: 60px; padding: 0; border: 2px solid #fff; border-radius: 12px; background: #fff; box-shadow: 0 0 0 1px #D3D6DE; overflow: hidden; cursor: pointer; } .looks button :deep(svg) { display: block; width: 100%; height: 100%; } .looks [aria-pressed="true"] { box-shadow: 0 0 0 2.5px #2152F3; }
.any { position: relative; flex: none; width: 36px; height: 36px; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px #C5C9D3; background: conic-gradient(#E5344A, #FFC21A, #12B76A, #2456F0, #7A2BD1, #E3127E, #E5344A); } .any input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; } .any:has(:focus-visible) { outline: 2px solid #2152F3; outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) { .in { animation: in .18s ease-out; } @keyframes in { from { opacity: 0; transform: translateY(6px); } } }
</style>
