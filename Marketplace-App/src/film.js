// Plays the clips of a video. A clip is a design like any other (drawn by `draw`), so everything that can be done to a post can be done to it.
// Its pieces are turned into small pictures once, and then moved about on a canvas.
import { computed } from 'vue'
import { FONTS, draw, slices } from './design'
import { fontText, load } from './images'
import { brandOf } from './store'

const held = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => 1 - (1 - held(x)) ** 3
const spring = (x) => { const k = held(x) - 1; return 1 + 2.5 * k ** 3 + 1.5 * k ** 2 }
const TURN = 0.45 // seconds in which one clip takes the place of the other
export const MOVES = { '': 'Lively', calm: 'Calm', still: 'Still' }
/** The moment at which everything of a clip is on screen, for a still picture of it. */
export const holdOf = (c) => Math.min(c.len - 0.1, 1.8)
/** Seconds as they are shown: 3 s, 2.7 s. */
export const sec = (x) => Math.round(x * 10) / 10

/* ---------- pieces as pictures ---------- */
let changed = () => {}
/** Says what to do when more of the pieces are ready to be shown. */
export const onReady = (f) => { changed = f }
let fonts
const loadFonts = () => (fonts ??= Promise.all(Object.values(FONTS).map(([f, w]) => document.fonts.load(`${w} 40px "${f.split(',')[0]}"`))).catch(() => {}))
const drawings = new WeakMap()
const drawn = (d) => { if (!drawings.has(d)) drawings.set(d, computed(() => draw(d, brandOf()))); return drawings.get(d).value }

const kept = new WeakMap() // a drawing → its pieces, for each size it is shown at. Gone when the drawing is.
function cut(d, k) {
	const p = drawn(d)
	if (!kept.has(p)) kept.set(p, new Map())
	const sizes = kept.get(p)
	let x = sizes.get(k)
	if (!x) {
		x = { list: [], done: null }
		sizes.set(k, x)
		x.done = pictures(p, k).then((list) => { x.list = list; changed() }).catch(() => {})
	}
	return x
}
async function pictures({ W, H, inner }, k) {
	await loadFonts()
	const all = slices(inner)
	const host = Object.assign(document.createElement('div'), { innerHTML: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>` })
	host.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none'
	document.body.append(host)
	const svg = host.firstChild, home = svg.getBoundingClientRect()
	const places = [...svg.children].map((el) => { const r = el.getBoundingClientRect(), gap = 34; const x = Math.max(-40, r.left - home.left - gap), y = Math.max(-40, r.top - home.top - gap); return [x, y, Math.min(W + 40, r.right - home.left + gap) - x, Math.min(H + 40, r.bottom - home.top + gap) - y] })
	host.remove()
	const list = await Promise.all(all.map(async (s, i) => {
		const [x, y, w, h] = places[i] ?? [0, 0, W, H]
		if (w <= 0 || h <= 0) return null
		const image = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * k)}" height="${Math.ceil(h * k)}" viewBox="${x} ${y} ${w} ${h}">${s.includes('<text') ? `<style>${await fontText(s)}</style>` : ''}${s}</svg>`))
		await image.decode?.().catch(() => {})
		return { image, x, y, w, h, id: /^<g data-p="([^"]+)"/.exec(s)?.[1] ?? '', blend: /^<g [^>]*mix-blend-mode:(\w+)/.exec(s)?.[1] ?? '' }
	}))
	const paint = (one) => { const c = (one.canvas ??= Object.assign(document.createElement('canvas'), { width: Math.ceil(one.w * k), height: Math.ceil(one.h * k) })); const pen = c.getContext('2d'); pen.clearRect(0, 0, c.width, c.height); pen.drawImage(one.image, 0, 0, c.width, c.height) }
	const found = list.filter(Boolean)
	found.forEach(paint)
	// Safari shows the fonts only from the second drawing on.
	await new Promise((done) => setTimeout(done, 60))
	found.forEach((one) => { paint(one); delete one.image })
	return found
}
/** Waits until every clip can be shown at once. Each is painted once out of sight, so none of them is slow the first time. */
export async function readyFor(clips, W, H) {
	await Promise.all(clips.map((c) => cut(c.d, scaleOf(c.d, W)).done))
	const pen = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d')
	for (const c of clips) { one(pen, c, holdOf(c), W, H, () => {}); await new Promise((done) => setTimeout(done)) }
}
const scaleOf = (d, W) => Math.round(W / drawn(d).W * 100) / 100

/* ---------- one moment ---------- */
/** How a piece looks at `t`: how much of it is seen, how far it is moved, its size and its turn. */
function pose(one, n, t, c, W, H) {
	const { id } = one
	if (c.mo === 'still') return [1, 0, 0, 1, 0]
	if (id === '' || id === 'bg' || id === 'name' || id === 'br' || id === 'side') return [1, 0, 0, 1, 0]
	if (c.mo === 'calm') return [ease((t - n * 0.14) / 0.7), 0, 0, 1, 0]
	if (id === 'pic' && one.w > W * 0.98 && one.h > H * 0.9) return [1, 0, 0, 1.02 + 0.1 * (t / c.len), 0]
	if (id === 'deco') return [ease(t / 0.4), Math.sin(t * 0.9) * 8, Math.cos(t * 0.8) * 8, 0.8 + 0.2 * spring(t / 0.8), 0]
	if (id === 'band') { const k = 1 - ease(t / 0.5); return W > H ? [1, one.w * k, 0, 1, 0] : [1, 0, one.h * k, 1, 0] }
	if (/^(pic|logo|m\d+|sk)$/.test(id)) { const at = t - (id === 'pic' || id === 'logo' ? 0.05 : 0.35 + n * 0.1); return [ease(at / 0.3), 0, Math.sin(t * 1.7) * 4, 0.6 + 0.4 * spring(at / 0.6), id === 'logo' ? 0 : Math.sin(t * 1.2) * 0.03] }
	const at = (t - 0.1 - n * 0.13) / 0.45
	return [ease(at * 1.6), 0, (1 - spring(at)) * 28, 1, 0]
}
const BLEND = { multiply: 'multiply', screen: 'screen', overlay: 'overlay', luminosity: 'luminosity' }
function one(pen, c, t, W, H, base) {
	const p = drawn(c.d), k = W / p.W
	pen.globalAlpha = 1
	if (c.d.film) base(c, W, H); else { pen.fillStyle = p.bg; pen.fillRect(0, 0, W, H) }
	let n = 0
	for (const it of cut(c.d, scaleOf(c.d, pen.canvas.width)).list) {
		if (it.id === 'bg') continue
		const [seen, dx, dy, s, r] = pose(it, /^(h|sub|x\d+|t\d+|m\d+|phone)$/.test(it.id) ? n++ : 0, t, c, p.W, p.H)
		if (seen <= 0 || s <= 0) continue
		pen.save()
		pen.globalAlpha = seen
		if (BLEND[it.blend]) pen.globalCompositeOperation = BLEND[it.blend]
		pen.translate((it.x + it.w / 2 + dx) * k, (it.y + it.h / 2 + dy) * k)
		if (r) pen.rotate(r)
		pen.drawImage(it.canvas, -it.w * k * s / 2, -it.h * k * s / 2, it.w * k * s, it.h * k * s)
		pen.restore()
	}
}
/** Paints a clip at `t`. In its first moments it comes in over `before`, the clip that was there. `base` paints the film that a clip lies on. */
export function paintClip(pen, c, t, W, H, base, before, way = 0) {
	const x = before && c.mo !== 'still' && t < TURN ? ease(t / TURN) : 1
	if (x === 1) return one(pen, c, t, W, H, base)
	one(pen, before, before.len, W, H, base)
	pen.save()
	pen.beginPath()
	if (way % 3 === 1) pen.arc(W / 2, H * 0.55, Math.hypot(W, H) * 0.62 * x, 0, Math.PI * 2); else if (way % 3 === 2) pen.rect(0, H * (1 - x), W, H); else pen.rect(W * (1 - x), 0, W, H)
	pen.clip()
	one(pen, c, t, W, H, base)
	pen.restore()
}
