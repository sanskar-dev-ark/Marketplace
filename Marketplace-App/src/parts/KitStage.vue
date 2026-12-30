<template>
	<div class="stage" :class="{ phone }">
		<div ref="paper" class="paper" tabindex="0" role="group" :aria-label="chosen ? `${nameOf(chosen)} is selected. Arrow keys move it, Alt with arrows changes its size, Delete removes it, Escape lets go.` : 'The template. Press Enter to select its parts one by one.'" @pointerdown="down" @keydown="key">
			<Design :d="d" :brand="look" :label="titled" square class="art" />
			<i v-if="line.x !== null" class="line x" :style="{ left: line.x / 10.8 + '%' }" /><i v-if="line.y !== null" class="line y" :style="{ top: line.y / 10.8 + '%' }" />
			<div v-if="chosen" class="box" :style="frame" @pointerdown.stop="grab($event, 'move')"><i v-for="c in ['tl', 'tr', 'bl', 'br']" :key="c" class="knob" :class="c" @pointerdown.stop="grab($event, c)" /></div>
			<Transition name="fade"><div v-if="desk.busy === 'ai' || desk.busy === 'paint' || desk.busy === 'picture'" class="veil" role="status"><span><Icon name="wand" :size="20" bold />{{ desk.busy === 'ai' ? 'Changing it…' : desk.busy === 'paint' ? 'Drawing a picture…' : 'Adding your picture…' }}</span></div></Transition>
		</div>
	</div>
</template>

<script setup>
// The template itself: press a part to select it, drag it, or pull its corners. Parts catch on the middle, the margins and each other.
import { computed, reactive, ref } from 'vue'
import { showKit } from '../design'
import { buzz } from '../gesture'
import { look } from '../library'
import { chosen, cut, desk, dye, pick, redo, titled, undo } from '../maker'
import { SIDE, nameOf, pieceOf } from '../sheet'
import Design from './Design.vue'
import Icon from './Icon.vue'
defineProps({ phone: Boolean })
const paper = ref(), line = reactive({ x: null, y: null })
const d = computed(() => showKit(desk.kit))
// A shape may run off the sheet: its frame stays where it can be reached.
const frame = computed(() => { const e = chosen.value, x = Math.max(-14, e.x), y = Math.max(-14, e.y), r = Math.min(SIDE + 14, e.x + e.w), b = Math.min(SIDE + 14, e.y + e.h); return { left: x / 10.8 + '%', top: y / 10.8 + '%', width: Math.max(10, r - x) / 10.8 + '%', height: Math.max(10, b - y) / 10.8 + '%' } })
const at = (event) => { const r = paper.value.getBoundingClientRect(), k = SIDE / r.width; return { x: (event.clientX - r.left) * k, y: (event.clientY - r.top) * k, k } }
/** What was pressed: words, pictures and the logo by their box, shapes by what is drawn. */
function under(event) {
	const { x, y } = at(event), all = desk.kit.elements
	const top = [...all].reverse().find((e) => e.type !== 'shape' && x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h)
	if (top) return top.id
	const piece = event.target.closest?.('[data-p]')?.dataset.p
	return all.find((e, i) => pieceOf(e, i) === piece)?.id ?? 'bg'
}
function down(event) {
	if (event.button) return
	const id = under(event)
	if (event.pointerType === 'mouse') { pick(id); if (id !== 'bg') grab(event, 'move'); return }
	// With a finger, a press that turns into scrolling selects nothing.
	const { clientX: x, clientY: y } = event
	addEventListener('pointerup', (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) < 9 && paper.value?.contains(e.target)) { pick(id); buzz() } }, { once: true })
}
let turn = 0
function grab(event, how) {
	if (event.button || !chosen.value) return
	event.preventDefault()
	paper.value.focus({ preventScroll: true })
	const from = at(event), el = chosen.value, was = { x: el.x, y: el.y, w: el.w, h: el.h }, step = 'drag ' + ++turn, others = desk.kit.elements.filter((e) => e.id !== el.id && e.type !== 'shape')
	const lines = { x: [SIDE / 2, 84, SIDE - 84, ...others.flatMap((e) => [e.x, e.x + e.w, e.x + e.w / 2])], y: [SIDE / 2, 84, SIDE - 84, ...others.flatMap((e) => [e.y, e.y + e.h, e.y + e.h / 2])] }
	let caught = ''
	/** Moves `value` so that one of its `edges` lies on a line, when one is near. */
	const snap = (axis, value, edges, near) => { let best = near, to = value; line[axis] = null; for (const l of lines[axis]) for (const o of edges) if (Math.abs(value + o - l) < best) { best = Math.abs(value + o - l); to = l - o; line[axis] = l } return to }
	const move = (e) => {
		const now = at(e), dx = now.x - from.x, dy = now.y - from.y, near = 7 * now.k
		if (Math.hypot(dx, dy) < 3 * now.k && !line.moved) return
		line.moved = true
		let o
		if (how === 'move') o = { x: snap('x', was.x + dx, [0, was.w / 2, was.w], near), y: snap('y', was.y + dy, [0, was.h / 2, was.h], near) }
		else {
			const least = el.type === 'shape' ? 20 : 60, left = how[1] === 'l', up = how[0] === 't', r = was.x + was.w, b = was.y + was.h
			if (el.type === 'shape' && ['circle', 'cross'].includes(el.shape) && Math.abs(was.w - was.h) < 6) { const s = Math.max(least, was.w + (left ? -dx : dx)); o = { x: left ? r - s : was.x, y: up ? b - s : was.y, w: s, h: s } } else {
				const x = left ? Math.min(r - least, snap('x', was.x + dx, [0], near)) : was.x, y = up ? Math.min(b - least, snap('y', was.y + dy, [0], near)) : was.y
				o = { x, y, w: left ? r - x : Math.max(least, snap('x', r + dx, [0], near) - x), h: up ? b - y : Math.max(least, snap('y', b + dy, [0], near) - y) }
			}
		}
		const now2 = `${line.x}|${line.y}`
		if (now2 !== caught && now2 !== 'null|null') buzz(5)
		caught = now2
		dye(o, step)
	}
	const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); Object.assign(line, { x: null, y: null, moved: false }) }
	addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
}
function key(event) {
	if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); return event.shiftKey ? redo() : undo() }
	const el = chosen.value, [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key] ?? [0, 0], far = event.shiftKey ? 40 : 6
	if (event.key === 'Enter') { event.preventDefault(); const all = desk.kit.elements, i = all.findIndex((e) => e.id === desk.sel); return pick(all[(i + 1) % all.length]?.id ?? 'bg') }
	if (event.key === 'Escape') return pick('')
	if (!el) return
	if (dx || dy) { event.preventDefault(); return dye(event.altKey ? { w: el.w + dx * far, h: el.h + dy * far } : { x: el.x + dx * far, y: el.y + dy * far }, event.altKey ? 'size' : 'move') }
	if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); cut() }
}
</script>

<style scoped>
.stage { width: 100%; } .paper { position: relative; width: 100%; max-width: var(--tall, 62vh); margin: 0 auto; outline: 0; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; } .paper:focus-visible { border-radius: 18px; box-shadow: 0 0 0 4px rgba(33,82,243,.3); }
.art { width: 100%; border-radius: 18px; box-shadow: 0 18px 38px -20px rgba(11,31,107,.55); cursor: pointer; }
.box { position: absolute; box-sizing: border-box; border: 2px solid #2152F3; border-radius: 4px; box-shadow: 0 0 0 1.5px rgba(255,255,255,.85); cursor: move; touch-action: none; }
.knob { position: absolute; width: 16px; height: 16px; box-sizing: border-box; border: 2.5px solid #2152F3; border-radius: 99px; background: #fff; box-shadow: 0 2px 6px rgba(13,21,51,.35); touch-action: none; } .knob::after { content: ''; position: absolute; inset: -14px; } .tl { left: -9px; top: -9px; cursor: nwse-resize; } .tr { right: -9px; top: -9px; cursor: nesw-resize; } .bl { left: -9px; bottom: -9px; cursor: nesw-resize; } .br { right: -9px; bottom: -9px; cursor: nwse-resize; } .phone .knob { width: 20px; height: 20px; }
.line { position: absolute; z-index: 1; background: #FF3D71; pointer-events: none; } .line.x { top: 0; bottom: 0; width: 1.5px; margin-left: -.75px; } .line.y { left: 0; right: 0; height: 1.5px; margin-top: -.75px; }
.veil { position: absolute; inset: 0; z-index: 2; display: flex; align-items: center; justify-content: center; border-radius: 18px; overflow: hidden; background: rgba(18,55,196,.28); } .veil::before { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 30%, rgba(255,255,255,.6) 50%, transparent 70%); transform: translateX(-100%); animation: shine 1.4s ease-in-out infinite; } @keyframes shine { to { transform: translateX(100%); } } .veil span { position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 99px; background: #fff; color: #1237C4; font-weight: 600; box-shadow: 0 14px 30px -12px rgba(11,31,107,.7); }
.fade-enter-active, .fade-leave-active { transition: opacity .2s; } .fade-enter-from, .fade-leave-to { opacity: 0; } @media (prefers-reduced-motion: reduce) { .veil::before { animation: none; content: none; } }
</style>
