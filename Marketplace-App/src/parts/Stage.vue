<template>
	<div ref="root" class="stage" :class="{ phone }">
		<div ref="paper" class="paper" tabindex="0" role="group" :aria-label="sel ? `${nameOf(sel)} is selected. Arrow keys move it, Escape lets go.` : 'The post. Press Enter to select its pieces one by one.'" :style="{ maxWidth: `min(100%, calc(${tall || (phone ? '46dvh' : '62vh')} * ${(p.W / p.H).toFixed(4)}))` }" @pointerdown="down" @click="tapped" @dblclick="twice" @pointermove="hover" @pointerleave="hot = null" @keydown="key">
			<slot /><Design :d="d" :brand="brand" fit class="art" /><slot name="over" />
			<i v-if="hot && !act" class="hot" :style="place(hot)" />
			<i v-if="guide.x" class="line x" /><i v-if="guide.y" class="line y" />
			<div v-if="sel && box" class="box" :class="{ still: !free }" :style="place(box)" @pointerdown.stop="grab($event, 'move')">
				<template v-if="free"><i v-for="c in ['tl', 'tr', 'bl', 'br']" :key="c" class="knob" :class="c" @pointerdown.stop="grab($event, 'size')" /><i class="spin" :class="{ in: box.y < 34 }" @pointerdown.stop="grab($event, 'turn')"><Icon name="turn" :size="14" bold /></i></template>
			</div>
		</div>

		<div v-if="sel && !act && !plain" ref="bar" role="toolbar" :aria-label="`Change ${nameOf(sel)}`" class="bar" :style="{ left: at.x + 'px', top: at.y + 'px' }" @keydown.esc="pick('')">
			<input v-if="words !== null && may('txt')" id="words" ref="field" class="field" :aria-label="`${nameOf(sel)} text`" :maxlength="sel === 'h' || sel === 'sub' ? 40 : 60" :value="words" placeholder="Write something" @input="write($event.target.value)" @keydown.enter="pick('')">
			<div class="tools">
				<button v-if="(colors.length || part.photo) && may('col') && !part.photo" type="button" class="tool" :aria-expanded="panel === 'color'" @click="toggle('color')"><span class="dots"><i v-for="(c, i) in colors.slice(0, 3)" :key="i" :style="{ background: c.now }" /></span>Colour</button>
				<button v-if="sel !== 'bg' && may('col')" type="button" class="tool" :aria-expanded="panel === 'back'" @click="toggle('back')"><i class="sw" :class="{ no: !own.b }" :style="{ background: own.b }" />Background</button>
				<button v-if="words !== null && may('txt')" type="button" class="tool" :aria-expanded="panel === 'font'" @click="toggle('font')"><Icon name="type" :size="17" />Font</button>
				<span v-if="free" class="size" role="group" aria-label="Size"><button type="button" aria-label="Smaller" @click="scale(1 / 1.1)">−</button><span>{{ Math.round((own.s ?? 1) * 100) }}%</span><button type="button" aria-label="Bigger" @click="scale(1.1)">+</button></span>
				<label v-if="part.photo && may('pic')" class="tool"><Icon name="image" :size="17" />Replace<input type="file" accept="image/*" aria-label="Replace photo" @change="$emit('photo', $event)"></label>
				<button v-if="part.deep || deep" type="button" class="tool" :aria-pressed="deep" @click="deep ? pick(sel.split('.')[0]) : dig()"><Icon name="parts" :size="17" />{{ deep ? 'Whole picture' : 'One part' }}</button>
				<button v-if="changed" type="button" class="tool only" aria-label="Back to how it was" title="Back to how it was" @click="reset"><Icon name="undo" :size="17" /></button>
				<button v-if="sel !== 'bg' && may(words === null ? 'pic' : 'txt')" type="button" class="tool only bin" aria-label="Remove" title="Remove" @click="drop"><Icon name="trash" :size="17" /></button>
			</div>
			<p v-if="!may('col') && !may('lay') && !may(words === null ? 'pic' : 'txt')" class="lock"><Icon name="lock" :size="16" />Your admin has locked this part of the template.</p>
			<div v-if="panel === 'color' || panel === 'back'" class="more">
				<div v-if="panel === 'color' && colors.length > 1" class="which" role="group" aria-label="Which colour"><button v-for="(c, i) in colors.slice(0, 8)" :key="i" type="button" :aria-pressed="which === i" :aria-label="c.name ?? `Colour ${i + 1}`" :style="{ background: c.now }" @click="which = i" /></div>
				<div class="pal"><button v-if="panel === 'back'" type="button" class="none" aria-label="No background" :aria-pressed="!own.b" @click="put({ b: undefined, bb: undefined })" /><button v-for="c in palette" :key="c" type="button" :aria-label="c" :aria-pressed="c === current" :style="{ background: c }" @click="paint(c)" /><label class="any" title="Any colour"><input type="color" :value="six(current)" aria-label="Any colour" @input="paint($event.target.value.toUpperCase(), 'any')"></label></div>
			</div>
			<div v-if="panel === 'font'" class="more fonts"><button v-for="(f, k) in FONTS" :key="k" type="button" :aria-pressed="font === k" :aria-label="`${NAMES[k]} font`" @click="setFont(k)"><span :style="{ fontFamily: f[0], fontWeight: f[1] }">Ag</span>{{ NAMES[k] }}</button><span v-if="sel === 'h' || sel === 'sub'" class="align" role="group" aria-label="Align"><button v-for="[k, n, icon] in [['l', 'Left', 'left'], ['m', 'Centre', 'middle'], ['r', 'Right', 'right']]" :key="k" type="button" :aria-label="n" :aria-pressed="d.al === k" :disabled="!may('lay')" @click="edit({ al: k })"><Icon :name="icon" :size="18" /></button></span></div>
		</div>

		<div class="under" :class="{ plain }"><slot name="acts"><span class="soft">{{ phone ? 'Tap' : 'Click' }} anything to change it</span></slot><span class="acts"><button v-if="gone.length && may('lay')" type="button" class="chip" @click="back">Bring back {{ gone.length }}</button><button v-if="plain && (may('txt') || may('pic'))" type="button" class="btn main adds" @click="pick(''); $emit('add')"><Icon name="plus" :size="16" bold />Add</button><button v-else-if="may('txt')" type="button" class="chip" @click="add"><Icon name="plus" :size="14" bold />Add text</button></span></div>
	</div>
</template>

<script setup>
// A design whose every piece can be selected, moved, sized, turned, recoloured, rewritten and removed, with the options at the selection.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { FONTS, draw } from '../design'
import { brandOf } from '../store'
import Design from './Design.vue'
import Icon from './Icon.vue'

const props = defineProps({
	d: { type: Object, required: true }, brand: Object, phone: Boolean,
	/** The options of what is selected are shown somewhere else on the page (DesignTools), not beside it. */
	plain: Boolean,
	/** The height it may have. */
	tall: String,
	/** (changes, name of the step, quiet): changes the design. Steps with the same name count as one for Undo. */
	edit: { type: Function, required: true },
	may: { type: Function, default: () => true }
})
defineEmits(['photo', 'add'])
const NAMES = { serif: 'Classic', modern: 'Modern', bold: 'Bold', hand: 'Script' }
const root = ref(), paper = ref(), bar = ref(), field = ref()
const sel = ref(''), deep = ref(false), box = ref(null), hot = ref(null), act = ref(''), panel = ref(''), which = ref(0)
const guide = reactive({ x: false, y: false }), at = reactive({ x: 0, y: 0 })
const p = computed(() => draw(props.d, props.brand ?? brandOf()))
const part = computed(() => p.value.parts[sel.value] ?? { k: [] })
const own = computed(() => props.d.e?.[sel.value] ?? {})
const free = computed(() => sel.value !== 'bg' && props.may('lay'))
const words = computed(() => (sel.value === 'h' ? props.d.h ?? '' : sel.value === 'sub' ? props.d.sub ?? '' : part.value.words ?? null))
const colors = computed(() => [...(words.value !== null ? [{ now: part.value.fill ?? '#101114', name: 'Text colour', text: true }] : []), ...part.value.k.map((c, i) => ({ now: c.now, i }))])
const current = computed(() => (panel.value === 'back' ? own.value.b ?? '' : colors.value[which.value]?.now ?? ''))
const six = (c) => { const x = (c || '#ffffff').toLowerCase(); return x.length === 4 ? '#' + [...x.slice(1)].map((y) => y + y).join('') : x.slice(0, 7) }
const palette = computed(() => { const b = props.brand ?? brandOf(); return [...new Set([props.d.bg, props.d.tx, props.d.ac, ...b.c, '#FFFFFF', '#101114', '#E5344A', '#F2701D', '#FFC21A', '#12B76A', '#0B7F78', '#2456F0', '#7A2BD1', '#E3127E', '#FFCFDF', '#BDF2D5'].filter(Boolean).map((c) => six(c).toUpperCase()))].slice(0, 19) })
const font = computed(() => (sel.value === 'h' ? props.d.ft || (props.d.art ? '' : 'serif') : own.value.f ?? ''))
const changed = computed(() => sel.value !== 'bg' && Object.entries(own.value).some(([k, v]) => v !== undefined && !['bb', 'hide'].includes(k) && !(k === 'w' && sel.value[0] === 'x')))
const gone = computed(() => Object.entries(props.d.e ?? {}).filter(([id, o]) => o.hide && p.value.parts[id]).map(([id]) => id))
const nameOf = (id) => ({ bg: 'Background', h: 'Headline', sub: 'Second line', name: 'Business name', phone: 'Phone number', sk: 'Sticker', br: 'Border', deco: 'Circles', band: 'Colour area', side: 'Colour area', logo: 'Logo' }[id] ?? (p.value.parts[id]?.photo ? 'Photo' : /^[tx]/.test(id) ? 'Text' : 'Picture'))

/* ---------- changing ---------- */
let step = 0
const put = (o, name) => {
	const all = { ...props.d.e, [sel.value]: { ...own.value, ...o } }
	for (const k of Object.keys(all[sel.value])) if (all[sel.value][k] === undefined) delete all[sel.value][k]
	return props.edit({ e: all }, name && `${name} ${sel.value}`)
}
function write(text) {
	const t = /^t(\d+)$/.exec(sel.value)?.[1]
	if (sel.value === 'h' || sel.value === 'sub') props.edit({ [sel.value]: text }, 'words ' + sel.value)
	else if (t) props.edit({ t: { ...props.d.t, [t]: text } }, 'words ' + sel.value)
	else put({ w: text }, 'words')
}
const paint = (c, name) => dye(panel.value === 'back' ? 'back' : which.value, c, name)
/** Gives one of the piece's colours, or its background, another colour. */
function dye(which, c, name) {
	if (which === 'back') return put({ b: c, bb: c && own.value.bb }, name && 'back')
	const it = colors.value[which]
	if (sel.value === 'bg') props.edit({ bg: c }, name && 'ground')
	else if (it?.text) put({ c }, name && 'color')
	else if (it) put({ k: { ...own.value.k, [it.i]: c } }, name && 'color' + it.i)
}
const setFont = (k) => (sel.value === 'h' ? props.edit({ ft: k }) : put({ f: k }))
const LOOKS = ['z', 'o', 'sd', 'bl', 'ol', 'oc', 'sp', 'br', 'ct', 'sa', 'wm', 'bu', 'cp', 'rd', 'fw', 'fc', 'fp']
function reset() { const { w, hide } = own.value; put({ x: undefined, y: undefined, s: undefined, r: undefined, c: undefined, k: undefined, b: undefined, bb: undefined, f: undefined, ...Object.fromEntries(LOOKS.map((k) => [k, undefined])), w: sel.value[0] === 'x' ? w : undefined, hide }) }
function drop() {
	const id = sel.value
	if (id === 'sk') props.edit({ sk: 0 }); else if (id === 'br') props.edit({ br: false })
	else if (/^[xm]\d/.test(id)) { const { [id]: _, ...rest } = props.d.e; props.edit({ e: rest }) } else put({ hide: true })
	pick('')
}
function back() { const e = { ...props.d.e }; for (const id of gone.value) { const { hide, ...rest } = e[id]; e[id] = rest } props.edit({ e }) }
function add() {
	const n = Math.max(0, ...Object.keys(props.d.e ?? {}).map((id) => +(/^x(\d+)$/.exec(id)?.[1] ?? 0))) + 1
	if (props.edit({ e: { ...props.d.e, ['x' + n]: { w: 'Your text', b: '#FFFFFF', c: '#101114' } } }) === false) return
	pick('x' + n)
	nextTick(() => { field.value?.focus({ preventScroll: true }); field.value?.select() })
}

/* ---------- selecting ---------- */
const toggle = (name) => { panel.value = panel.value === name ? '' : name; which.value = 0; nextTick(seat) }
function pick(id, inside = false) { sel.value = id; deep.value = inside; panel.value = id === 'bg' && props.may('col') ? 'color' : ''; which.value = 0; hot.value = null; if (!id) box.value = null; nextTick(measure) }
/** The piece under a point: the topmost one, or the part of a picture when looking inside it. */
function under(x, y, inside = deep.value) {
	const el = document.elementsFromPoint(x, y).find((e) => paper.value.contains(e) && e.ownerSVGElement && e.closest('[data-p]'))
	if (!el) return null
	const whole = el.closest('[data-p]').dataset.p, piece = el.closest('[data-i]')
	return inside && piece && piece.closest('[data-p]') === el.closest('[data-p]') ? { id: piece.dataset.i, inside: true } : { id: whole, inside: false }
}
function dig() { const id = sel.value; const first = paper.value.querySelector(`[data-p="${id}"] [data-i], [data-p="${id}"][data-i]`); if (first) pick(first.dataset.i, true) }
let touch = false
function down(event) {
	touch = event.pointerType !== 'mouse'
	if (touch || event.button) return // a finger may be scrolling: it selects when it lifts
	const hit = under(event.clientX, event.clientY)
	if (!hit) return
	pick(hit.id, hit.inside)
	if (hit.id !== 'bg') nextTick(() => { measure(); grab(event, 'move') })
}
function tapped(event) { if (!touch || event.target.closest('.box')) return; const hit = under(event.clientX, event.clientY); if (hit) pick(hit.id, hit.inside) }
function twice(event) {
	if (words.value !== null) { field.value?.focus({ preventScroll: true }); field.value?.select(); return }
	const hit = under(event.clientX, event.clientY, true)
	if (hit?.inside) pick(hit.id, true)
}
function hover(event) {
	if (act.value || event.pointerType !== 'mouse' || event.target.closest('.box')) { hot.value = null; return }
	const hit = under(event.clientX, event.clientY)
	hot.value = hit && hit.id !== 'bg' && hit.id !== sel.value ? around(elements(hit.id)) : null
}
const outside = (event) => { if (sel.value && !root.value?.contains(event.target) && !event.target.closest?.('[data-keep]')) pick('') }

/* ---------- measuring ---------- */
const elements = (id = sel.value) => (paper.value ? [...paper.value.querySelectorAll(`[data-p="${id}"], [data-i="${id}"]`)] : [])
function around(els) {
	const all = els.map((e) => e.getBoundingClientRect()).filter((r) => r.width || r.height)
	if (!all.length) return null
	const f = paper.value.getBoundingClientRect()
	const x = Math.min(...all.map((r) => r.left)), y = Math.min(...all.map((r) => r.top))
	return { x: x - f.left, y: y - f.top, w: Math.max(...all.map((r) => r.right)) - x, h: Math.max(...all.map((r) => r.bottom)) - y }
}
const place = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' })
function measure() {
	if (!paper.value) return
	backs()
	if (!sel.value) return
	const found = around(elements())
	if (found) box.value = sel.value === 'bg' ? { x: 0, y: 0, w: paper.value.clientWidth, h: paper.value.clientHeight } : found
	else if (props.plain ? !p.value.parts[sel.value] : !field.value) return pick('') // it was undone, or the design is another one
	else box.value = null
	nextTick(seat)
}
/** Backgrounds fit what is on them: measured here, and kept with the design so it looks the same everywhere. */
function backs() {
	const e = {}
	for (const [id, o] of Object.entries(props.d.e ?? {})) {
		if (!o.b || o.hide) continue
		const all = elements(id).map((g) => g.querySelector(':scope > g:last-child')?.getBBox()).filter((b) => b?.width)
		if (!all.length) continue
		const x = Math.min(...all.map((b) => b.x)), y = Math.min(...all.map((b) => b.y))
		const w = Math.max(...all.map((b) => b.x + b.width)) - x, h = Math.max(...all.map((b) => b.y + b.height)) - y
		const gap = Math.min(12, h * 0.22)
		const bb = [x - gap, y - gap / 2, w + gap * 2, h + gap].map((n) => Math.round(n * 10) / 10)
		if (String(bb) !== String(o.bb)) e[id] = { ...o, bb }
	}
	if (Object.keys(e).length) props.edit({ e: { ...props.d.e, ...e } }, '', true)
}
/** The bar goes above the selection, or below it, and always stays on the page. */
function seat() {
	if (!bar.value || !box.value) return
	const f = paper.value.getBoundingClientRect(), r = root.value.getBoundingClientRect(), W = bar.value.offsetWidth, H = bar.value.offsetHeight
	const left = f.left - r.left, top = f.top - r.top
	const roof = props.phone ? 60 : 70
	// Room for the turn handle, on the side where it is.
	const low = box.value.y < 34
	const above = box.value.y - H - (free.value && !low ? 44 : 14)
	const y = f.top + above >= roof && free.value ? above : Math.min(box.value.y + box.value.h + (free.value && low ? 44 : 14), f.height + 10)
	at.y = top + (sel.value === 'bg' ? f.height + 10 : f.top + y + H > innerHeight - 8 && f.top + above >= 0 ? above : y)
	at.x = Math.max(8 - r.left, Math.min(left + box.value.x + box.value.w / 2 - W / 2, document.documentElement.clientWidth - r.left - W - 8))
}

/* ---------- moving, sizing and turning ---------- */
/** A point of the screen, in the measures the piece is drawn in. */
const local = (el, x, y) => new DOMPoint(x, y).matrixTransform(el.parentNode.getScreenCTM().inverse())
const turnBy = (deg, x, y) => { const a = deg * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] }
/** Its place after a new size and turn, so that its middle `c` stays where it is. */
function pose({ x = 0, y = 0, s = 1, r = 0 }, s2, r2, c) {
	const [ux, uy] = turnBy(-r, c.x - x, c.y - y)
	const [vx, vy] = turnBy(r2, ux / s * s2, uy / s * s2)
	return { x: c.x - vx, y: c.y - vy, s: s2, r: r2 }
}
const middle = () => { const f = paper.value.getBoundingClientRect(); return [f.left + box.value.x + box.value.w / 2, f.top + box.value.y + box.value.h / 2] }
const within = (n, a, b) => Math.max(a, Math.min(b, n))
function scale(by) { const el = elements()[0]; if (!el) return; put(pose(own.value, within((own.value.s ?? 1) * by, 0.2, 8), own.value.r ?? 0, local(el, ...middle())), 'size') }
/** A size and a turn given as amounts. */
function shape({ s = own.value.s ?? 1, r = own.value.r ?? 0 }) { const el = elements()[0]; if (!el || !box.value) return; measure(); put(pose(own.value, within(s, 0.2, 8), r, local(el, ...middle())), 'shape') }
/** Puts the middle of the piece on the middle of the design. */
function centre(across) {
	const el = elements()[0]
	if (!el || !box.value) return
	const f = paper.value.getBoundingClientRect(), [mx, my] = middle(), from = local(el, mx, my), to = local(el, across ? f.left + f.width / 2 : mx, across ? my : f.top + f.height / 2)
	put({ x: (own.value.x ?? 0) + to.x - from.x, y: (own.value.y ?? 0) + to.y - from.y })
}
/** Which pieces there are, from the bottom one to the top one. */
const order = computed(() => [...new Set([...p.value.inner.matchAll(/<g data-p="([^"]+)"/g)].map((m) => m[1]))].filter((id) => id !== 'bg'))
const canGo = (way) => { const at = order.value.indexOf(sel.value); return at >= 0 && (way > 0 ? at < order.value.length - 1 : at > 0) }
const lift = (way) => put({ z: (own.value.z ?? 0) + way || undefined })
function grab(event, how) {
	const el = elements()[0]
	if (!el || !box.value || event.button) return
	event.preventDefault?.()
	paper.value.focus({ preventScroll: true })
	const from = { ...own.value }, [mx, my] = middle(), sx = event.clientX, sy = event.clientY
	const f = paper.value.getBoundingClientRect(), c = local(el, mx, my), name = `${how}${++step}`
	const far = Math.hypot(sx - mx, sy - my) || 1, angle = Math.atan2(sy - my, sx - mx)
	let moved = false
	const go = (e) => {
		if (e.pointerId !== event.pointerId) return
		let dx = e.clientX - sx, dy = e.clientY - sy
		if (!moved && Math.hypot(dx, dy) < 4) return
		if (!free.value) return
		moved = true
		act.value = how
		if (how === 'move') {
			let x = within(mx + dx, f.left, f.right), y = within(my + dy, f.top, f.bottom)
			guide.x = Math.abs(x - f.left - f.width / 2) < 5; guide.y = Math.abs(y - f.top - f.height / 2) < 5
			if (guide.x) x = f.left + f.width / 2
			if (guide.y) y = f.top + f.height / 2
			const to = local(el.isConnected ? el : elements()[0] ?? el, x, y)
			put({ x: (from.x ?? 0) + to.x - c.x, y: (from.y ?? 0) + to.y - c.y }, name)
		} else if (how === 'size') put(pose(from, within((from.s ?? 1) * Math.hypot(e.clientX - mx, e.clientY - my) / far, 0.2, 8), from.r ?? 0, c), name)
		else { let r = ((from.r ?? 0) + (Math.atan2(e.clientY - my, e.clientX - mx) - angle) * 180 / Math.PI + 540) % 360 - 180; const near = Math.round(r / 45) * 45; if (Math.abs(r - near) < 4) r = near; put(pose(from, from.s ?? 1, r, c), name) }
	}
	const end = (e) => {
		if (e.pointerId !== event.pointerId) return
		removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end)
		Object.assign(guide, { x: false, y: false })
		act.value = ''
		// A press without a move on the selection reaches what lies on top of it there.
		if (!moved && how === 'move' && e.type === 'pointerup') { const hit = under(e.clientX, e.clientY); if (hit && hit.id !== sel.value && hit.id !== 'bg') return pick(hit.id, hit.inside) }
		nextTick(measure)
	}
	addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end)
}
function key(event) {
	const to = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
	if (event.key === 'Escape') return pick('')
	if (event.key === 'Enter') { const all = [...new Set([...paper.value.querySelectorAll('[data-p]')].map((e) => e.dataset.p))]; event.preventDefault(); return pick(all[(all.indexOf(sel.value) + (event.shiftKey ? all.length - 1 : 1)) % all.length]) }
	if (!sel.value) return
	if ((event.key === 'Delete' || event.key === 'Backspace') && sel.value !== 'bg' && props.may(words.value === null ? 'pic' : 'txt')) { event.preventDefault(); return drop() }
	if (!to || !free.value) return
	event.preventDefault()
	const by = event.shiftKey ? 10 : 1
	put({ x: (own.value.x ?? 0) + to[0] * by, y: (own.value.y ?? 0) + to[1] * by }, 'nudge')
}

watch(() => props.d, () => nextTick(measure), { deep: true })
let sized
onMounted(() => { sized = new ResizeObserver(measure); sized.observe(paper.value); document.addEventListener('pointerdown', outside); document.fonts?.ready.then(measure); measure() })
onBeforeUnmount(() => { sized?.disconnect(); document.removeEventListener('pointerdown', outside) })
defineExpose({ pick, sel, part, own, words, colors, palette, font, free, deep, changed, nameOf, put, write, dye, setFont, reset, drop, dig, shape, centre, canGo, lift })
</script>

<style scoped>
.stage { position: relative; width: 100%; } .paper { position: relative; width: 100%; margin: 0 auto; outline: 0; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; } .paper:focus-visible { border-radius: 14px; box-shadow: 0 0 0 3px rgba(33,82,243,.35); }
.art { width: 100%; border-radius: 14px; box-shadow: 0 16px 34px -18px rgba(16,17,20,.45); } .art :deep([data-p]:not([data-p="bg"])) { cursor: move; } .art :deep([data-p="bg"]) { cursor: pointer; }
.hot { position: absolute; box-sizing: border-box; border: 1.5px solid #2152F3; border-radius: 3px; opacity: .6; pointer-events: none; }
.box { position: absolute; box-sizing: border-box; border: 2px solid #2152F3; border-radius: 3px; cursor: move; touch-action: none; box-shadow: 0 0 0 1px rgba(255,255,255,.85); } .box.still { cursor: default; } .box::before { content: ''; position: absolute; inset: -8px; }
.knob { position: absolute; width: 14px; height: 14px; box-sizing: border-box; border: 2px solid #2152F3; border-radius: 50%; background: #fff; touch-action: none; } .knob::after { content: ''; position: absolute; inset: -11px; } .tl { left: -8px; top: -8px; cursor: nwse-resize; } .tr { right: -8px; top: -8px; cursor: nesw-resize; } .bl { left: -8px; bottom: -8px; cursor: nesw-resize; } .br { right: -8px; bottom: -8px; cursor: nwse-resize; }
.spin { position: absolute; left: 50%; top: -34px; width: 24px; height: 24px; margin-left: -12px; border-radius: 50%; background: #2152F3; color: #fff; display: flex; align-items: center; justify-content: center; cursor: grab; touch-action: none; box-shadow: 0 2px 6px rgba(16,17,20,.3); } .spin.in { top: auto; bottom: -34px; } .spin::after { content: ''; position: absolute; inset: -8px; }
.line { position: absolute; background: #E3127E; pointer-events: none; } .line.x { left: 50%; top: 0; bottom: 0; width: 1.5px; } .line.y { top: 50%; left: 0; right: 0; height: 1.5px; }
.bar { position: absolute; z-index: 12; width: max-content; max-width: min(500px, calc(100vw - 16px)); box-sizing: border-box; padding: 8px; border-radius: 14px; background: #fff; border: 1px solid #D9DCE5; box-shadow: 0 18px 44px -12px rgba(16,17,20,.42); display: flex; flex-direction: column; gap: 8px; animation: rise .16s ease-out; } @keyframes rise { from { opacity: 0; transform: translateY(6px); } }
.bar .field { min-height: 40px; } .tools { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.tool { position: relative; min-height: 38px; padding: 0 9px; border: 0; border-radius: 9px; background: none; color: #101114; font-size: 13.5px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; } .tool:hover { background: #F1F2F6; } .tool[aria-expanded="true"], .tool[aria-pressed="true"] { background: #EDF1FF; color: #1B43C9; } .tool input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; font-size: 0; } .only { width: 38px; padding: 0; justify-content: center; } .bin { color: #C81E2F; } .bin:hover { background: #FFE9EA; }
.dots { display: inline-flex; } .dots i, .sw { width: 18px; height: 18px; box-sizing: border-box; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px #C5C9D3; } .dots i + i { margin-left: -8px; } .sw { border-radius: 5px; } .no, .none { background: linear-gradient(to top right, #fff 46%, #E5344A 46%, #E5344A 54%, #fff 54%) !important; }
.size { display: inline-flex; align-items: center; height: 36px; border: 1px solid #D9DCE5; border-radius: 9px; font-size: 13px; font-weight: 500; font-variant-numeric: tabular-nums; } .size span { min-width: 40px; text-align: center; } .size button { width: 32px; height: 100%; padding: 0; border: 0; background: none; color: #101114; font-size: 18px; line-height: 1; cursor: pointer; }
.more { border-top: 1px solid #E9EBF0; padding: 9px 2px 2px; } .which, .pal { display: flex; flex-wrap: wrap; gap: 7px; } .which { margin-bottom: 9px; padding-bottom: 9px; border-bottom: 1px solid #E9EBF0; } .which button { width: 38px; height: 26px; border-radius: 7px; } .which button, .pal button, .any { padding: 0; border: 2px solid #fff; box-shadow: 0 0 0 1px #C5C9D3; cursor: pointer; } .pal button, .any { width: 30px; height: 30px; box-sizing: border-box; border-radius: 50%; } .which [aria-pressed="true"], .pal [aria-pressed="true"] { box-shadow: 0 0 0 2.5px #2152F3; } .any { position: relative; background: conic-gradient(#E5344A, #FFC21A, #12B76A, #2456F0, #7A2BD1, #E3127E, #E5344A); } .any input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.fonts { display: flex; flex-wrap: wrap; gap: 6px; } .fonts > button { width: 60px; min-height: 56px; padding: 0; border: 1px solid #D9DCE5; border-radius: 9px; background: #fff; color: #101114; font-size: 12px; cursor: pointer; } .fonts > button span { display: block; font-size: 22px; line-height: 1.25; } .fonts > [aria-pressed="true"] { border-color: #2152F3; box-shadow: 0 0 0 1px #2152F3; } .align { display: inline-flex; align-items: center; } .align button { width: 36px; height: 40px; padding: 0; border: 0; border-radius: 8px; background: none; color: #101114; cursor: pointer; } .align [aria-pressed="true"] { background: #EDF1FF; color: #1B43C9; }
.lock { margin: 0; padding: 8px; display: flex; gap: 8px; align-items: center; color: #5A5E69; font-size: 14px; }
.under { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; margin-top: 12px; font-size: 13.5px; } .acts { display: inline-flex; gap: 8px; margin-left: auto; align-items: center; } .adds { min-height: 40px; padding: 0 16px; } .under.plain { align-items: center; } .chip { display: inline-flex; align-items: center; gap: 5px; min-height: 34px !important; font-size: 13.5px !important; }
@media (max-width: 860px) { .bar { width: calc(100vw - 16px); max-width: 420px; } .tool { min-height: 42px; } .pal button, .any { width: 34px; height: 34px; } .box .knob { width: 18px; height: 18px; } }
@media (prefers-reduced-motion: reduce) { .bar { animation: none; } }
</style>
