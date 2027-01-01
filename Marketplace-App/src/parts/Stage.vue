<template>
	<div ref="root" class="stage" :class="{ phone }">
		<div ref="paper" class="paper" tabindex="0" role="group" :aria-label="sel ? `${nameOf(sel)} is selected. Arrow keys move it, Escape lets go.` : 'The post. Press Enter to select its pieces one by one.'" :style="{ maxWidth: `min(100%, calc(${tall || (phone ? '46dvh' : '62vh')} * ${(p.W / p.H).toFixed(4)}))` }" @pointerdown="down" @click="tapped" @dblclick="twice" @pointermove="hover" @pointerleave="hot = null" @keydown="key">
			<slot /><Design :d="d" :brand="brand" fit class="art" /><slot name="over" />
			<i v-if="hot && !act" class="hot" :style="place(hot)" />
			<i v-if="guide.x" class="line x" /><i v-if="guide.y" class="line y" />
			<div v-if="sel && sel !== 'bg' && box" class="box" :class="{ still: !free }" :style="place(box)" @pointerdown.stop="grab($event, 'move')">
				<template v-if="free"><i v-for="c in ['tl', 'tr', 'bl', 'br']" :key="c" class="knob" :class="c" @pointerdown.stop="grab($event, 'size')" /><i class="spin" :class="{ in: box.y < 34 }" @pointerdown.stop="grab($event, 'turn')"><Icon name="turn" :size="14" bold /></i></template>
			</div>
		</div>

		<div v-if="$slots.acts" class="under"><slot name="acts" /></div>
	</div>
</template>

<script setup>
// A design whose every piece can be selected, moved, sized and turned. What else can be done to a piece is in DesignTools, which works on what is selected here.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { say } from '../actions'
import { draw } from '../design'
import { brandOf } from '../store'
import Design from './Design.vue'
import Icon from './Icon.vue'

const props = defineProps({
	d: { type: Object, required: true }, brand: Object, phone: Boolean,
	/** The height it may have. */
	tall: String,
	/** (changes, name of the step, quiet): changes the design. Steps with the same name count as one for Undo. */
	edit: { type: Function, required: true },
	may: { type: Function, default: () => true },
	undo: { type: Function, required: true }, redo: { type: Function, required: true }
})
const root = ref(), paper = ref()
const sel = ref(''), deep = ref(false), box = ref(null), hot = ref(null), act = ref('')
const guide = reactive({ x: false, y: false })
const p = computed(() => draw(props.d, props.brand ?? brandOf()))
const part = computed(() => p.value.parts[sel.value] ?? { k: [] })
const own = computed(() => props.d.e?.[sel.value] ?? {})
const free = computed(() => sel.value !== 'bg' && props.may('lay'))
const words = computed(() => (sel.value === 'h' ? props.d.h ?? '' : sel.value === 'sub' ? props.d.sub ?? '' : part.value.words ?? null))
const colors = computed(() => [...(words.value !== null ? [{ now: part.value.fill ?? '#101114', name: 'Text colour', text: true }] : []), ...part.value.k.map((c, i) => ({ now: c.now, i }))])
const six = (c) => { const x = (c || '#ffffff').toLowerCase(); return x.length === 4 ? '#' + [...x.slice(1)].map((y) => y + y).join('') : x.slice(0, 7) }
/** The few colours that go with this design: its own, the brand's, and black and white. */
const palette = computed(() => { const b = props.brand ?? brandOf(); return [...new Set([props.d.tx, props.d.ac, props.d.bg, ...b.c, '#FFFFFF', '#101114', '#E5344A', '#FFC21A', '#12B76A'].filter(Boolean).map((c) => six(c).toUpperCase()))].slice(0, 8) })
const font = computed(() => (sel.value === 'h' ? props.d.ft || (props.d.art ? '' : 'serif') : own.value.f ?? ''))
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
/** Gives one of the piece's colours another colour. */
function dye(which, c, name) {
	const it = colors.value[which]
	if (it?.text) put({ c }, name && 'color')
	else if (it) put({ k: { ...own.value.k, [it.i]: c } }, name && 'color' + it.i)
}
const setFont = (k) => (sel.value === 'h' ? props.edit({ ft: k }) : put({ f: k }))
/** Takes the piece away. The message, the Undo button and Cmd or Ctrl + Z all bring it back. */
function drop() {
	const id = sel.value, name = nameOf(id)
	const done = id === 'sk' ? props.edit({ sk: 0 }) : id === 'br' ? props.edit({ br: false }) : /^[xm]\d/.test(id) ? props.edit({ e: Object.fromEntries(Object.entries(props.d.e).filter(([k]) => k !== id)) }) : put({ hide: true })
	if (done === false) return
	pick('')
	say(`${name} removed`, { label: 'Undo', go: props.undo })
}

/* ---------- selecting ---------- */
function pick(id, inside = false) { sel.value = id; deep.value = inside; hot.value = null; if (!id) box.value = null; nextTick(measure) }
/** Puts the cursor in the words of the selected piece, whose field is in DesignTools. */
const type = (all) => nextTick(() => { const el = document.getElementById('words'); el?.focus({ preventScroll: true }); if (all) el?.select() })
/** The piece under a point: the topmost one, or the part of a picture when looking inside it. */
function under(x, y, inside = deep.value) {
	const el = document.elementsFromPoint(x, y).find((e) => paper.value.contains(e) && e.ownerSVGElement && e.closest('[data-p]'))
	if (!el) return null
	const whole = el.closest('[data-p]').dataset.p, piece = el.closest('[data-i]')
	return inside && piece && piece.closest('[data-p]') === el.closest('[data-p]') ? { id: piece.dataset.i, inside: true } : { id: whole, inside: false }
}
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
	if (words.value !== null) return type(true)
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
	else if (!p.value.parts[sel.value]) pick('') // it was undone, or the design is another one
	else box.value = null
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
/** Where the piece is, in the measures of the design: its middle and its size. */
const spot = () => { if (!box.value) return null; const k = p.value.W / paper.value.clientWidth, { x, y, w, h } = box.value; return { x: (x + w / 2) * k, y: (y + h / 2) * k, w: w * k, h: h * k, W: p.value.W, H: p.value.H } }
/** What colour is in the middle of the design, where a new text goes. A photo has none. */
function ground() {
	const f = paper.value.getBoundingClientRect()
	const el = document.elementsFromPoint(f.left + f.width / 2, f.top + f.height / 2).find((e) => paper.value.contains(e) && (e.tagName === 'image' || e.tagName === 'CANVAS' || /^#/.test(e.getAttribute('fill') ?? '')))
	return el?.getAttribute('fill') ?? ''
}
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
		// A click on words puts the cursor in them. On a phone the keyboard waits until the field is tapped.
		if (!moved && how === 'move' && e.type === 'pointerup' && e.pointerType === 'mouse' && words.value !== null) type()
		nextTick(measure)
	}
	addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end)
}
/** Undo and redo from anywhere on the page, except while something else is being written. */
function keys(event) {
	if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z' || document.querySelector('dialog[open], [role="dialog"], [role="alertdialog"]')) return
	if (event.target.id !== 'words' && event.target.closest?.('input, textarea, [contenteditable]')) return
	event.preventDefault()
	if (event.shiftKey) props.redo(); else props.undo()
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
onMounted(() => { sized = new ResizeObserver(measure); sized.observe(paper.value); document.addEventListener('pointerdown', outside); document.addEventListener('keydown', keys); document.fonts?.ready.then(measure); measure() })
onBeforeUnmount(() => { sized?.disconnect(); document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', keys) })
defineExpose({ pick, sel, part, own, words, colors, palette, font, free, nameOf, put, write, dye, setFont, drop, scale, spot, ground })
</script>

<style scoped>
.stage { position: relative; width: 100%; } .paper { position: relative; width: 100%; margin: 0 auto; outline: 0; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; } .paper:focus-visible { border-radius: 14px; box-shadow: 0 0 0 3px rgba(33,82,243,.35); }
.art { width: 100%; border-radius: 14px; box-shadow: 0 16px 34px -18px rgba(16,17,20,.45); } .art :deep([data-p]:not([data-p="bg"])) { cursor: move; } .art :deep([data-p="bg"]) { cursor: pointer; }
.hot { position: absolute; box-sizing: border-box; border: 1.5px solid #2152F3; border-radius: 3px; opacity: .6; pointer-events: none; }
.box { position: absolute; box-sizing: border-box; border: 2px solid #2152F3; border-radius: 3px; cursor: move; touch-action: none; box-shadow: 0 0 0 1px rgba(255,255,255,.85); } .box.still { cursor: default; } .box::before { content: ''; position: absolute; inset: -8px; }
.knob { position: absolute; width: 14px; height: 14px; box-sizing: border-box; border: 2px solid #2152F3; border-radius: 50%; background: #fff; touch-action: none; } .knob::after { content: ''; position: absolute; inset: -11px; } .tl { left: -8px; top: -8px; cursor: nwse-resize; } .tr { right: -8px; top: -8px; cursor: nesw-resize; } .bl { left: -8px; bottom: -8px; cursor: nesw-resize; } .br { right: -8px; bottom: -8px; cursor: nwse-resize; }
.spin { position: absolute; left: 50%; top: -34px; width: 24px; height: 24px; margin-left: -12px; border-radius: 50%; background: #2152F3; color: #fff; display: flex; align-items: center; justify-content: center; cursor: grab; touch-action: none; box-shadow: 0 2px 6px rgba(16,17,20,.3); } .spin.in { top: auto; bottom: -34px; } .spin::after { content: ''; position: absolute; inset: -8px; }
.line { position: absolute; background: #E3127E; pointer-events: none; } .line.x { left: 50%; top: 0; bottom: 0; width: 1.5px; } .line.y { top: 50%; left: 0; right: 0; height: 1.5px; }
.under { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin-top: 12px; font-size: 13.5px; }
@media (max-width: 860px) { .box .knob { width: 18px; height: 18px; } }
</style>
