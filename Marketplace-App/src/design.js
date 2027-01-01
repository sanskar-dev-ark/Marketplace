// How a post's design is drawn. Every place that shows a design uses `draw`, so a change to a post or a brand is seen everywhere.
//
// A design is either a template with its own artwork ({ art: 'buns', h, sub, t, … }) or one drawn from its settings ({ ly, pic, … }).
import ART from './parts/art.json'
import { isPicture } from './images'
import { drawSheet, kitColors } from './sheet'

const SAMPLE = 'Northside Club' // the name written in the templates' artwork; the brand's own name takes its place
const plain = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const hex = (c, or) => (/^#[0-9a-f]{3,8}$/i.test(c ?? '') ? c : or)
const n1 = (x) => +x.toFixed(1)

/* The templates. `lines` and `sub` are the words of the artwork that the Headline and Second line boxes change. */
const T = (key, art, name, group, lines, sub, colors, pic, ft) => ({ key, art, name, group, lines, sub, colors, pic, ft })
export const TEMPLATES = [
	T('buns', 'plant-swap-saturday-from-10-3d59', 'Plant swap, Saturday from 10', 'new', ['Plant', 'swap'], 'Saturday from 10', ['#FFCFDF', '#4A0A2B', '#A5134F'], 'buns', 'serif'),
	T('pour', 'open-mic-night-northside-clu-2aa1', 'Open mic night', 'new', ['OPEN', 'MIC', 'NIGHT'], null, ['#E3127E', '#FFFFFF', '#FFFFFF'], 'mic', 'bold'),
	T('two', 'bring-a-friend-northside-clu-f165', 'Bring a friend for free', 'offer', ['Bring a friend'], 'Free all week', ['#BDF2D5', '#083D2D', '#0B6B43'], 'friends', 'modern'),
	T('closed', 'new-year-hours-thu-31-8-to-2-316d', 'New Year opening hours', 'hours', ['New Year', 'hours'], null, ['#0B3B2B', '#A6F2CF', '#FFFFFF'], 'shape', 'modern'),
	T('cake', 'pottery-class-thursday-6-pm-9177', 'Pottery class this Thursday', 'new', ['Pottery class'], 'Thursday, 6 pm', ['#CFC0FF', '#34117A', '#8A0F5C'], 'cake', 'serif'),
	T('run', 'run-5-km-friday-7-am-northsi-20eb', 'Friday run club, 5 km', 'new', ['RUN'], 'Friday, 7 am', ['#EDEEF2', '#101114', '#D91E2B'], 'shape', 'bold'),
	T('film', 'film-night-in-the-park-north-c4ee', 'Film night in the park', 'new', ['Film night'], 'in the park', ['#15102B', '#F1ECFF', '#C9B4FF'], 'shape', 'modern'),
	T('hire', 'apply-today-we-are-hiring-a-379a', 'We are hiring a coach', 'team', ['We are', 'hiring', 'a coach'], null, ['#5A1FD1', '#FFFFFF', '#E5D8FF'], 'shape', 'bold'),
	T('open', 'doors-open-at-7-every-weekda-122f', 'Doors open at 7, weekdays', 'hours', ['Doors', 'open', 'at 7'], 'Every weekday', ['#EF3E3A', '#FFFFFF', '#FFE3E6'], 'shape', 'bold'),
	T('kids', 'art-club-for-kids-northside-80b2', 'Art club for kids', 'team', ['Art club'], 'for kids', ['#FFFFFF', '#101114', '#E5344A'], 'shape', 'hand'),
	T('ask', 'what-should-we-read-next-nor-5304', 'What should we read next?', 'team', ['What should', 'we read next?'], null, ['#4A0D2B', '#FFC3D7', '#FF9EC0'], 'shape', 'serif'),
	T('dance', 'salsa-for-beginners-northsid-87ee', 'Salsa for beginners', 'new', ['Salsa'], 'for beginners', ['#FF6C8F', '#3B0518', '#3B0518'], 'shape', 'serif'),
	T('photo', 'photo-walk-sunday-8-am-north-c46b', 'Sunday photo walk', 'new', ['Photo walk'], 'Sunday, 8 am', ['#C6CAD3', '#1B1D22', '#33363E'], 'shape', 'modern'),
	T('chess', 'chess-in-the-library-northsi-f7d3', 'Chess in the library', 'team', ['Chess in', 'the library'], null, ['#A6F2CF', '#06291A', '#06291A'], 'shape', 'modern'),
	T('yoga', 'slow-yoga-monday-evenings-no-371c', 'Slow yoga, Monday evenings', 'new', ['Slow yoga'], 'Monday evenings', ['#0E4F4A', '#E8FFF9', '#8FDCCB'], 'shape', 'serif'),
	T('poll', 'which-class-should-we-add-sa-99e4', 'Which class should we add?', 'team', ['Which class', 'should we add?'], null, ['#0B7F78', '#FFFFFF', '#D5FFF5'], 'shape', 'modern'),
	T('choir', 'winter-choir-sunday-at-4-all-79df', 'Winter choir, Sunday at 4', 'new', ['Winter choir'], 'Sunday at 4, all voices welcome', ['#F6ECF8', '#3C1053', '#7A1FA2'], 'shape', 'serif')
]
export const template = (key) => TEMPLATES.find((t) => t.key === key)
const TEXT = /<text\b([^>]*)>([^<]*)<\/text>/g

export const FONTS = {
	serif: ['Instrument Serif, Georgia, serif', 400, 0.42, 1], modern: ['Geist, Inter, sans-serif', 600, 0.58, 0.82], bold: ['Archivo Black, Geist, sans-serif', 400, 0.68, 0.72], hand: ['Caveat, Segoe Print, Bradley Hand, cursive', 700, 0.44, 1.1]
}
const WIDTHS = { Instrument: 0.42, Anton: 0.45, Archivo: 0.68, Caveat: 0.44, Bricolage: 0.52, Syne: 0.74, Unbounded: 0.78, Space: 0.6, Playfair: 0.5 }
const widthOf = (family) => Object.entries(WIDTHS).find(([k]) => family.includes(k))?.[1] ?? 0.54
const STICKERS = ['', 'New', '20% off', 'Today only']

/** Splits words over at most `most` lines, as evenly as they go. */
function split(text, most) {
	const words = text.trim().split(/\s+/)
	const count = Math.min(most, words.length)
	let best = null
	const walk = (from, left, lines) => {
		if (left === 1) {
			const all = [...lines, words.slice(from).join(' ')]
			const size = Math.max(...all.map((l) => l.length))
			if (!best || size <= best.size) best = { size, all }
			return
		}
		for (let i = from + 1; i <= words.length - left + 1; i++) walk(i, left - 1, [...lines, words.slice(from, i).join(' ')])
	}
	if (words.length > 14) return Array.from({ length: count }, (_, i) => words.slice(Math.floor(i * words.length / count), Math.floor((i + 1) * words.length / count)).join(' '))
	walk(0, count, [])
	return best.all
}

/** Dark or light text, whichever reads better on this colour. */
export function ink(color) {
	const c = hex(color, '#000000').replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3')
	const light = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
	return 0.2126 * light[0] + 0.7152 * light[1] + 0.0722 * light[2] > 0.36 ? '#101114' : '#FFFFFF'
}
export const brandColors = (brand) => { const tx = ink(brand.c[0]); return { bg: brand.c[0], tx, ac: ink(brand.c[0]) === ink(brand.c[1]) ? tx : brand.c[1] } }

const picture = (src, x, y, w, h, more = '') => `<image href="${src}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" ${more}/>`
const PLAIN = ['Geist, Inter, sans-serif', 600, 0.54]
/** The business name, with the logo beside it when there is one. */
function nameTag(brand, x, y, anchor, { words, fill, font }, size = 15) {
	const width = words.length * size * font[2]
	const logo = isPicture(brand.logo)
	const box = size * 1.75
	let mark = ''
	if (logo) {
		const at = anchor === 'end' ? x - box : anchor === 'middle' ? x - (width + box + 7) / 2 : x
		mark = picture(brand.logo, at, y - size * 0.34 - box / 2, box, box, 'preserveAspectRatio="xMidYMid meet"')
		x = anchor === 'end' ? at - 7 : anchor === 'middle' ? at + box + 7 : x + box + 7
		if (anchor === 'middle') anchor = 'start'
	}
	return `${mark}<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-family="${font[0]}" font-weight="${font[1]}" fill="${fill}" text-anchor="${anchor}">${esc(words)}</text>`
}

/* ---------- pieces ----------
Everything on a design can be picked and changed by itself. Each piece has an id, and `d.e[id]` holds what was changed about it:
x, y, s, r (moved, sized, turned), c (colour of its words), k (its other colours, by their place), b and bb (a background and its measures),
f (font), w (words), hide, z (how many pieces it moved forward, or back),
o (how much of it can be seen, 0.1 to 1), sd (shadow, 0 to 100), bl (how it blends with what is under it),
words: ol and oc (outline and its colour), sp (space between letters),
photos: br, ct, sa, wm, bu (brightness, contrast, colour, warmth, blur), cp and rd (cut square or round, and round corners), fw and fc (frame), fp (mirrored).
Ids: bg, h, sub, name, phone, t<n> (other words), g<n> (pictures and shapes; g<n>.<m> is one part of it), pic, sk, br, x<n> (added text), m<n> (added picture: `ph` a photo with `ar` its shape, or `pc` a drawing).
`d.ov` is a layer over the whole picture and under the words: { k: which one, c: its colour, o: how strong }. */

/** The shapes of the artwork that belong together: [first, last, and which of its parts belong together]. The rest stand alone. */
const GROUPS = {
	buns: [[1, 1, [[1, 7], [8, 13], [14, 18]]]], cake: [[1, 1, [[3, 4]]]], two: [[2, 5]], hire: [[1, 2]], open: [[1, 6]], photo: [[1, 9]], chess: [[1, 32]], yoga: [[1, 4]],
	film: [[1, 2], [3, 9], [10, 12], [16, 30, [[17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30]]]],
	ask: [[3, 6], [7, 10], [11, 14], [15, 18]], poll: [[3, 6], [7, 10], [11, 14]], choir: [[1, 5], [6, 10], [11, 15], [16, 20], [21, 25]], friends: [[0, 0, [[0, 3]]]]
}
const known = new Map()
/** The outermost elements of a drawing, remembered for the drawings that never change. */
function tops(svg) {
	if (known.has(svg)) return known.get(svg)
	const out = slices(svg)
	if (known.size > 300) known.clear()
	known.set(svg, out)
	return out
}
/** The same, for what changes all the time. */
export function slices(svg) {
	const out = []
	let depth = 0, from = 0
	for (const m of svg.matchAll(/<(\/?)\w+[^>]*?(\/?)>/g)) {
		if (!m[1] && !depth) from = m.index
		if (m[1]) depth--; else if (!m[2]) depth++
		if (!depth) out.push(svg.slice(from, m.index + m[0].length))
	}
	return out
}
const amount = (x, from, to, or) => (Number.isFinite(x) ? Math.round(Math.max(from, Math.min(to, x)) * 100) / 100 : or)
export const BLENDS = { multiply: 'Darken', screen: 'Lighten', overlay: 'Mix', luminosity: 'Tint' }
/* Filters are written beside what uses them. Their ids say what they do, so two with the same id are the same. */
const shadow = (n) => `<filter id="sd${n}" filterUnits="userSpaceOnUse" x="-500" y="-500" width="1800" height="2000" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="${n1(1 + n * 0.09)}" stdDeviation="${n1(1 + n * 0.09)}" flood-color="#0A0F1C" flood-opacity="${(0.25 + n * 0.004).toFixed(2)}"/></filter>`
/** The filter for a photo's light and colour: [its definition, the attribute that uses it]. */
function tone(o) {
	const [br, ct, sa, wm, bu] = [amount(o.br, 30, 170, 100), amount(o.ct, 30, 170, 100), amount(o.sa, 0, 200, 100), amount(o.wm, -50, 50, 0), amount(o.bu, 0, 20, 0)]
	if (br === 100 && ct === 100 && sa === 100 && !wm && !bu) return ['', '']
	const id = `tn${[br, ct, sa, wm, bu].join('_').replace(/-/g, 'm').replace(/\./g, 'p')}`, k = ct / 100, up = (br - 100) / 130 + (1 - k) / 2
	return [`<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${sa / 100}"/><feColorMatrix values="${n2(1 + wm / 170)} 0 0 0 0 0 1 0 0 0 0 0 ${n2(1 - wm / 170)} 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="linear" slope="${n2(k)}" intercept="${n2(up)}"/><feFuncG type="linear" slope="${n2(k)}" intercept="${n2(up)}"/><feFuncB type="linear" slope="${n2(k)}" intercept="${n2(up)}"/></feComponentTransfer>${bu ? `<feGaussianBlur stdDeviation="${bu}" edgeMode="duplicate"/>` : ''}</filter>`, `filter="url(#${id})"`]
}
const n2 = (x) => +x.toFixed(3)
const num = (x, or = 0) => (Number.isFinite(x) ? +x.toFixed(3) : or)
function painter(d) {
	const parts = {}
	const boxed = new Set()
	const own = (id) => d.e?.[id] ?? {}
	const part = (id) => (parts[id] ??= { k: [], hide: !!own(id).hide })
	/** Puts the colours chosen for these pieces in place of the drawn ones; the first id that has one wins. */
	const paint = (raw, ...ids) => raw.replace(/(fill|stroke)="(#[0-9a-f]{3,8})"/gi, (all, where, color) => {
		const at = ids.map((id) => { const { k } = part(id); const i = k.findIndex((x) => x.raw === color); return i < 0 ? k.push({ raw: color, now: color }) - 1 : i })
		const now = ids.map((id, n) => hex(own(id).k?.[at[n]])).find(Boolean) ?? color
		ids.forEach((id, n) => { parts[id].k[at[n]].now = now })
		return `${where}="${now}"`
	})
	const wrap = (id, inner, inside) => {
		part(id)
		const o = own(id)
		if (o.hide || !inner) return ''
		const moved = o.x || o.y || o.r || (o.s && o.s !== 1) ? ` transform="translate(${num(o.x)} ${num(o.y)}) rotate(${num(o.r)}) scale(${num(o.s, 1)})"` : ''
		let box = ''
		if (hex(o.b) && o.bb && !boxed.has(id)) { boxed.add(id); const [x, y, w, h] = o.bb.map((n) => num(n)); box = `<rect data-b="1" x="${x}" y="${y}" width="${w}" height="${h}" rx="${n1(Math.min(12, h * 0.22))}" fill="${o.b}"/>` }
		let look = '', defs = ''
		if (amount(o.o, 0.1, 1, 1) < 1) look += ` opacity="${amount(o.o, 0.1, 1, 1)}"`
		if (BLENDS[o.bl]) look += ` style="mix-blend-mode:${o.bl}"`
		if (o.sd > 0) { const n = Math.round(amount(o.sd, 0, 100, 0)); defs = shadow(n); look += ` filter="url(#sd${n})"` }
		let line = ''
		if (parts[id].words !== undefined && id !== 'sk') {
			if (o.ol > 0) line += ` stroke="${hex(o.oc, ink(parts[id].fill ?? '#101114'))}" stroke-width="${amount(o.ol, 0, 12, 0)}" stroke-linejoin="round" paint-order="stroke"`
			if (o.sp) { line += ` letter-spacing="${amount(o.sp, -4, 20, 0)}"`; inner = inner.replace(/ letter-spacing="[^"]*"/g, '') }
		}
		return `<g data-${inside ? 'i' : 'p'}="${id}"${moved}${look}>${defs}${box}${hex(o.b) || line ? `<g${line}>${inner}</g>` : inner}</g>`
	}
	/** Notes a piece with words and gives what it is written in: its words, colour and font. */
	const words = (id, text, fill, font) => {
		const o = own(id)
		const now = { words: o.w ?? text, fill: hex(o.c, fill), font: FONTS[o.f] ?? font, f: o.f ?? '' }
		Object.assign(part(id), now)
		return now
	}
	/** A picture made of parts: each part can be picked too. `raw` is one <g> around them. */
	const picture = (id, raw, groups = []) => {
		const open = /^<g\b[^>]*>/.exec(raw)?.[0]
		const kids = open ? tops(raw.slice(open.length, -4)) : []
		if (kids.length < 2) return paint(raw, id)
		part(id).deep = true
		return paint(open, id) + kids.map((kid, j) => { const sub = `${id}.${groups.find(([a, b]) => j >= a && j <= b)?.[0] ?? j}`; return wrap(sub, paint(kid, sub, id), true) }).join('') + '</g>'
	}
	/** A photo with everything that can be done to it, at `x`, `y` and as large as `w` by `h`. A `free` one is not cut by the layout, so it can have corners and a frame. */
	const photo = (id, src, x, y, w, h, free = true) => {
		const o = own(id), [defs, look] = tone(o)
		Object.assign(part(id), { photo: true, flip: true, free })
		if (free && (o.cp === 's' || o.cp === 'c')) { const q = Math.min(w, h); x += (w - q) / 2; y += (h - q) / 2; w = h = q }
		const rd = free ? (o.cp === 'c' ? w / 2 : amount(o.rd, 0, 50, id === 'pic' ? 5 : 0) / 100 * Math.min(w, h)) : 0
		const frame = free ? amount(o.fw, 0, 30, 0) : 0
		const image = `<image href="${src}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" preserveAspectRatio="xMidYMid slice" ${look}${rd ? ` style="clip-path: inset(0 round ${n1(rd)}px)"` : ''}/>`
		return `${defs}${o.fp ? `<g transform="translate(${n1(2 * x + w)} 0) scale(-1 1)">${image}</g>` : image}${frame ? `<rect x="${n1(x - frame / 2)}" y="${n1(y - frame / 2)}" width="${n1(w + frame)}" height="${n1(h + frame)}" rx="${n1(rd ? rd + frame / 2 : 0)}" fill="none" stroke="${hex(o.fc, '#FFFFFF')}" stroke-width="${frame}"/>` : ''}`
	}
	/** A drawing or a shape, `half` as large to each side of its middle. */
	const figure = (id, key, x, y, half, bg, ac) => {
		part(id).flip = true
		const way = own(id).fp ? -1 : 1
		if (SHAPES[key]) return paint(`<g transform="translate(${n1(x)} ${n1(y)}) scale(${n2(half / 100 * way)} ${n2(half / 100)})">${SHAPES[key][1].replaceAll('AC', ac).replaceAll('BG', bg)}</g>`, id)
		const f = (FIGURES[key] ?? FIGURES.buns)()
		return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n2(half / 112 * way)} ${n2(half / 112)})">${picture(id, /^<g transform[^>]*>/.test(f) && tops(f).length === 1 ? f : `<g>${f}</g>`, GROUPS[key]?.[0][2])}</g>`
	}
	/** The pictures and the text a person added, in the middle until they are moved. */
	const added = (W, H, fill) => Object.keys(d.e ?? {}).filter((id) => /^[xm]\d+$/.test(id)).map((id) => { if (id[0] === 'm') { const o = own(id), ar = amount(o.ar, 0.3, 3.5, 1), w = 180 * Math.min(1.25, Math.sqrt(ar)); return isPicture(o.ph) ? wrap(id, photo(id, o.ph, W / 2 - w / 2, H / 2 - w / ar / 2, w, w / ar)) : wrap(id, figure(id, o.pc, W / 2, H / 2, 70, hex(d.bg, '#2456F0'), ink(hex(d.bg, '#2456F0')) === ink(hex(d.ac, '#DCE6FF')) ? hex(d.ac, '#DCE6FF') : hex(d.tx, '#FFFFFF'))) } const t = words(id, '', fill, FONTS.modern); return t.words.trim() ? wrap(id, `<text x="${n1(W / 2)}" y="${n1(H / 2)}" text-anchor="middle" font-size="30" font-family="${t.font[0]}" font-weight="${t.font[1]}" fill="${t.fill}">${esc(t.words)}</text>`) : '' }).join('')
	return { parts, own, part, paint, wrap, words, picture, photo, figure, added }
}
/** Shapes that can be added: [name, drawing around the middle]. AC and BG are the design's accent and background. */
export const SHAPES = {
	circle: ['Circle', '<circle r="96" fill="AC"/>'], square: ['Square', '<rect x="-92" y="-92" width="184" height="184" rx="14" fill="AC"/>'], bar: ['Bar', '<rect x="-150" y="-34" width="300" height="68" rx="34" fill="AC"/>'], line: ['Line', '<rect x="-150" y="-5" width="300" height="10" rx="5" fill="AC"/>'],
	ring: ['Ring', '<circle r="84" fill="none" stroke="AC" stroke-width="20"/>'], star: ['Star', '<path d="M0-98 29-33 99-26 46 21 62 90 0 54-62 90-46 21-99-26-29-33Z" fill="AC"/>'], heart: ['Heart', '<path d="M0 88C-62 44-96 8-96-34a50 50 0 0 1 96-22 50 50 0 0 1 96 22C96 8 62 44 0 88Z" fill="AC"/>'], burst: ['Burst', `<path d="M${Array.from({ length: 32 }, (_, i) => { const a = i * Math.PI / 16, r = i % 2 ? 76 : 98; return `${n1(Math.sin(a) * r)} ${n1(-Math.cos(a) * r)}` }).join('L')}Z" fill="AC"/>`],
	arrow: ['Arrow', '<path d="M-96-16H22V-62L98 0 22 62V16H-96Z" fill="AC"/>'], bubble: ['Bubble', '<path d="M-70-80H70a28 28 0 0 1 28 28V20a28 28 0 0 1-28 28H-10L-52 90V48H-70a28 28 0 0 1-28-28V-52a28 28 0 0 1 28-28Z" fill="AC"/>']
}
/** Drawings that can be added. */
export const DRAWINGS = { buns: 'Plants', cup: 'Music', cake: 'Pots', mic: 'Microphone', friends: 'Friends' }

/* ---------- the layer over the picture ---------- */
export const OVERLAYS = { all: 'Tint', up: 'From below', down: 'From above', side: 'From the left', edge: 'Edges', glow: 'Glow', dots: 'Dots', lines: 'Stripes', grid: 'Grid' }
function overlay(ov, W, H) {
	if (!OVERLAYS[ov?.k]) return ''
	const c = hex(ov.c, '#0A0F1C'), id = `ov-${ov.k}-${c.slice(1)}`, fill = (what, look = '') => `<g pointer-events="none" data-ov="1" opacity="${amount(ov.o, 0.05, 1, 0.5)}">${what ? `<defs>${what}</defs>` : ''}<rect width="${n1(W)}" height="${n1(H)}" fill="${what ? `url(#${id})` : c}"${look}/></g>`
	const stops = (...all) => all.map(([at, o]) => `<stop offset="${at}" stop-color="${c}" stop-opacity="${o}"/>`).join('')
	const from = (x1, y1, x2, y2) => fill(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops([0, 1], [0.35, 0.62], [0.8, 0.08], [1, 0])}</linearGradient>`)
	const tile = (size, what, more = '') => fill(`<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"${more}>${what}</pattern>`)
	return {
		all: () => fill(), up: () => from(0, 1, 0, 0), down: () => from(0, 0, 0, 1), side: () => from(0, 0, 1, 0),
		edge: () => fill(`<radialGradient id="${id}" r=".78">${stops([0.45, 0], [0.75, 0.45], [1, 1])}</radialGradient>`), glow: () => fill(`<radialGradient id="${id}" cx=".85" cy=".1" r=".95">${stops([0, 1], [0.4, 0.5], [1, 0])}</radialGradient>`),
		dots: () => tile(16, `<circle cx="8" cy="8" r="2.2" fill="${c}"/>`), lines: () => tile(16, `<rect width="6" height="16" fill="${c}"/>`, ' patternTransform="rotate(45)"'), grid: () => tile(28, `<path d="M0 .75H28M.75 0V28" stroke="${c}" stroke-width="1.5"/>`)
	}[ov.k]()
}
/** A drawing cut into its pieces, from the bottom one to the top one: { id, s }. What belongs to no piece has no id. */
export function pieces(svg) {
	const out = []
	for (const s of slices(svg)) { const id = /^<g data-p="([^"]+)"/.exec(s)?.[1] ?? ''; const last = out.at(-1); if (last && id && last.id === id) last.s += s; else out.push({ id, s }) }
	return out
}
/** Puts the layer over the pictures and under the words, and every piece at the height it was given. `nest` wraps what belongs to the artwork. */
function stack(d, W, H, art, rest, nest = (s) => s) {
	const e = d.e ?? {}, moved = Object.keys(e).filter((id) => e[id].z)
	if (!d.ov && !moved.length) return nest(art) + rest
	let all = [...pieces(art).map((x) => ({ ...x, art: true })), ...pieces(rest)]
	const cover = overlay(d.ov, W, H)
	if (cover) {
		const over = (x) => /^(h|sub|name|phone|t\d+|x\d+|m\d+|sk|br|logo|band|side)$/.test(x.id)
		all = [...all.filter((x) => !over(x)), { id: '', s: cover, ov: true }, ...all.filter(over)]
	}
	for (const id of moved) {
		const at = all.findIndex((x) => x.id === id)
		if (at < 0) continue
		// Steps are counted in pieces: what cannot be selected is passed with the one beside it.
		const [one] = all.splice(at, 1), way = Math.sign(e[id].z)
		let to = at, left = Math.min(40, Math.abs(Math.round(e[id].z)))
		while (left && (way > 0 ? to < all.length : to > 1)) { const next = all[way > 0 ? to : to - 1]; to += way; if (next.id || next.ov) left-- }
		all.splice(to, 0, one)
	}
	let out = '', run = ''
	for (const x of all) if (x.art) run += x.s; else { if (run) out += nest(run); run = ''; out += x.s }
	return out + (run ? nest(run) : '')
}
/** `o`, with the changes to single pieces that it makes meaningless taken away: places after a new layout, colours after new colours. */
export function fitted(d, o) {
	if (!d.e || 'e' in o) return o
	const other = (k) => k in o && o[k] !== d[k]
	const art = other('art'), places = art || other('al') || (!d.art && (other('ly') || other('ra')))
	if (!places && !('tx' in o)) return o
	return { ...o, e: Object.fromEntries(Object.entries(d.e).filter(([id]) => !art || !/^[gt]\d|^pic/.test(id)).map(([id, v]) => { const { x, y, s, r, bb, c, k, ...rest } = v; return [id, { ...rest, ...(places ? {} : { x, y, s, r, bb }), ...('tx' in o ? {} : { c, k }) }] })) }
}

/** What sits over any design: a border and a sticker. */
function extras(d, W, H, line, low, P) {
	const border = d.br ? P.wrap('br', P.paint(`<rect x="11" y="11" width="${n1(W - 22)}" height="${n1(H - 22)}" fill="none" stroke="${line}" stroke-width="3"/>`, 'br')) : ''
	if (!STICKERS[d.sk]) return border
	const circle = P.paint(`<circle r="44" fill="${line}"/>`, 'sk')
	const t = P.words('sk', STICKERS[d.sk], ink(P.parts.sk.k[0].now), ['Geist, Inter, sans-serif', 700, 0.58])
	return border + P.wrap('sk', `<g transform="translate(${n1(W - 62)} ${n1(low)}) rotate(-10)">${circle}<text y="6" text-anchor="middle" font-size="${n1(Math.min(18, t.words.length > 7 && !P.own('sk').w ? 14 : 18, 78 / (Math.max(t.words.length, 1) * t.font[2])))}" font-weight="${t.font[1]}" font-family="${t.font[0]}" fill="${t.fill}">${esc(t.words)}</text></g>`)
}

function drawArt(d, brand) {
	const t = template(d.art)
	const [b0, t0] = t.colors
	const H = d.ra === '4:5' ? 500 : 400
	const lines = split(d.h || ' ', t.lines.length)
	const font = FONTS[d.ft]
	const recolored = d.tx && d.tx !== t0
	let headline = 0
	let index = -1
	let lineFill = null
	let taken = false // something is already written at the bottom right
	let bottom = 0
	const P = painter(d)
	const write = (all, attributes, raw) => {
		index++
		const text = plain(raw)
		const at = Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
		const x = +at.x || 0
		if (+at.y > 360 && at['text-anchor'] === 'end' && !text.includes(SAMPLE)) taken = true
		if (text.includes(SAMPLE)) {
			if (!d.nm) return ''
			return P.wrap('name', nameTag(brand, x, +at.y, at['text-anchor'] ?? 'start', P.words('name', text.replace(SAMPLE, brand.name), recolored ? hex(d.tx, at.fill) : at.fill, PLAIN), +at['font-size']))
		}
		const isLine = t.lines[headline] === text
		const isSub = text === t.sub
		const words = isLine ? lines[headline++] ?? '' : isSub ? d.sub ?? '' : d.t?.[index] ?? text
		const id = isLine ? 'h' : isSub ? 'sub' : 't' + index
		const fill = recolored ? hex(at.fill === t0 || isLine ? d.tx : d.ac, at.fill) : at.fill
		const own = P.words(id, isLine ? d.h ?? '' : words, fill)
		if (!words.trim()) return ''
		const anchor = (isLine || isSub) && d.al && d.al !== 'o' ? { l: 'start', m: 'middle', r: 'end' }[d.al] : at['text-anchor'] ?? 'start'
		const left = (isLine || isSub) && d.al && d.al !== 'o' ? { l: 28, m: 200, r: 372 }[d.al] : x
		const chosen = isLine ? font : own.font
		const [family, weight, wide] = chosen ?? [at['font-family'], at['font-weight'] ?? 400, widthOf(at['font-family'])]
		let size = +at['font-size'] * (isLine ? (d.fz ?? 100) / 100 : 1)
		if (words !== text || size !== +at['font-size'] || chosen) {
			const longest = isLine ? Math.max(...lines.map((l) => l.length)) : words.length
			const room = t.key === 'film' && (isLine || isSub) ? 250 : anchor === 'middle' ? 344 : anchor === 'end' ? left - 28 : 374 - left
			// Two texts on one row, such as a day and its opening hours, share the width.
			size = Math.min(size, (isLine || isSub ? room : room * 0.55) / (longest * wide))
		}
		if (isLine) { lineFill = fill; bottom = Math.max(bottom, +at.y) }
		const move = left !== x || !at.transform ? '' : ` transform="${at.transform}"`
		return P.wrap(id, `<text x="${left}" y="${at.y}" font-size="${n1(size)}" font-family="${family.replace(/"/g, "'")}" font-weight="${weight}" fill="${own.fill}" text-anchor="${anchor}"${at['letter-spacing'] && words === text ? ` letter-spacing="${at['letter-spacing']}"` : ''}${move}>${esc(words)}</text>`)
	}
	const els = tops(ART[t.art])
	const groups = GROUPS[t.key] ?? []
	const first = /fill="(#[0-9a-f]+)"/i.exec(els[0])?.[1] ?? b0
	const bg = d.bg && d.bg !== b0 ? hex(d.bg, first) : first
	const ground = els[0].replace(`fill="${first}"`, `fill="${bg}"`)
	P.part('bg').k.push({ raw: bg, now: bg })
	let inner = els.slice(1).map((raw, n) => {
		const i = n + 1
		const [a = i, b = i, within = []] = groups.find(([from, to]) => i >= from && i <= to) ?? []
		const id = 'g' + a
		if (raw.includes('<text')) { const text = raw.replace(TEXT, write); return a === b ? text : P.wrap(id, text) }
		if (a === b) return P.wrap(id, P.picture(id, raw, within))
		const sub = `${id}.${within.find(([from, to]) => i >= from && i <= to)?.[0] ?? i}`
		P.part(id).deep = true
		return P.wrap(id, P.wrap(sub, P.paint(raw, sub, id), true))
	}).join('')
	// A template without a second line of its own still takes one.
	if (!t.sub && d.sub?.trim()) {
		const low = bottom > 280
		const own = P.words('sub', d.sub, lineFill, PLAIN)
		inner += P.wrap('sub', `<text x="${low ? 372 : 28}" y="${low ? (taken ? 350 : 376) : bottom + 26}" text-anchor="${low ? 'end' : 'start'}" font-size="${n1(Math.min(17, (low ? 170 : 344) / (d.sub.length * own.font[2])))}" font-weight="${own.font[1]}" font-family="${own.font[0]}" fill="${own.fill}">${esc(d.sub)}</text>`)
		if (low) taken = true
	}
	if (d.nm && brand.phone && !taken) inner += phone(P, brand, 372, 376, lineFill)
	const line = hex(recolored ? d.tx : lineFill, '#101114')
	const own = P.added(400, H, lineFill ?? d.tx) + extras(d, 400, H, line, H - 90, P)
	if (H > 400) inner = `<g data-p="bg"><rect width="400" height="500" fill="${bg}"/></g>` + stack(d, 400, H, `<g data-p="bg">${ground}</g>${inner}`, own, (s) => `<svg y="50" width="400" height="400" viewBox="0 0 400 400">${s}</svg>`)
	else inner = stack(d, 400, H, `<g data-p="bg">${ground}</g>${inner}`, own)
	return { W: 400, H, bg, inner, parts: P.parts }
}
function phone(P, brand, x, y, fill) {
	const t = P.words('phone', brand.phone, fill, PLAIN)
	return P.wrap('phone', `<text x="${n1(x)}" y="${n1(y)}" text-anchor="end" font-size="15" font-weight="${t.font[1]}" font-family="${t.font[0]}" fill="${t.fill}">${esc(t.words)}</text>`)
}

const FIGURES = {
	buns: () => ART['art-ecca'], cup: () => ART['art-135e'], cake: () => ART['art-8f44'],
	mic: () => { const g = /<g transform="translate\(292 168\) rotate\(28\)">(.*?)<\/g>/s.exec(ART[template('pour').art])[1]; return `<g transform="rotate(28) scale(.8) translate(0 -78)">${g}</g>` },
	friends: () => { const g = /<circle cx="142".*<\/g>/s.exec(ART[template('two').art])[0]; return `<g transform="scale(.82) translate(-200 -230)">${g}</g>` }
}
/** A small picture of a drawing or a shape, 100 by 100. */
export const sketch = (key, bg = '#2456F0', ac = '#FFFFFF') => { const g = painter({}).figure('pic', key, 50, 50, SHAPES[key]?.[0] === 'Bar' || SHAPES[key]?.[0] === 'Line' ? 26 : 34, hex(bg, '#2456F0'), hex(ac, '#FFFFFF')); return `<rect width="100" height="100" fill="${hex(bg, '#2456F0')}"/>${g}` }
/** A photo in one of its looks, 100 by 100. */
export const photoLook = (src, o) => { const [defs, look] = tone(o); return isPicture(src) ? `${defs}<image href="${src}" width="100" height="100" preserveAspectRatio="xMidYMid slice" ${look}/>` : '' }
export const RATIOS = { sq: '1:1', po: '4:5' }
const ratio = (ra) => { const [a, b] = String(ra ?? '1:1').split(':').map(Number); return Math.max(0.4, Math.min(2.5, a / b || 1)) }

function drawOwn(d, brand) {
	const r = ratio(d.ra)
	const wide = r > 1.15
	const W = r > 1 ? 400 * r : 400
	const H = r > 1 ? 400 : 400 / r
	const [bg, tx, ac] = [hex(d.bg, '#2456F0'), hex(d.tx, '#FFFFFF'), hex(d.ac, '#DCE6FF')]
	const photo = d.pic === 'photo' && isPicture(d.ph)
	const full = d.ly === 'full' && photo
	const side = d.ly === 'side'
	const band = d.ly === 'band'
	const al = d.al === 'o' || !d.al ? (d.ly === 'stack' ? 'm' : 'l') : d.al
	const [family, weight, cw, k] = FONTS[d.ft] ?? FONTS.serif
	const [l1, l2 = ''] = split(d.h || ' ', 2)
	const bh = Math.min(178, H * 0.46)
	const alone = d.pic === 'none' || (!photo && d.pic === 'photo')
	const box = side ? [28, W / 2 - 50] : wide && d.ly === 'classic' && !alone ? [28, W * 0.52] : [28, W - 56]
	const room = box[1]
	const x = { l: box[0], m: box[0] + room / 2, r: box[0] + room }[al]
	const anchor = { l: 'start', m: 'middle', r: 'end' }[al]
	const base = (band ? 42 : wide ? 62 : 50) * k * (d.fz ?? 100) / 100
	const longest = Math.max(l1.length, l2.length, 1)
	const size = Math.min(base, band ? 50 : 99, room / (longest * cw))
	const sub = d.sub ?? ''
	const tall = size * (l2 ? 1.92 : 1) + (sub ? 28 : 0)
	const top = band ? H - bh + 18 : full ? H - 66 - tall : 32
	const y1 = top + size * 0.76
	const y2 = y1 + size * 0.92
	const y3 = (l2 ? y2 : y1) + 28
	const [ct, cs] = band ? [bg, bg] : full ? ['#FFFFFF', '#FFFFFF'] : [tx, ac]

	// Where the picture goes: its centre and half its size.
	let P
	if (band) P = [W / 2, (H - bh) / 2, Math.min(170, (H - bh) / 2.1)]
	else if (side) P = [W * 0.75, H / 2, Math.min(W * 0.21, H * 0.4)]
	else if (wide) P = [W - 175, H / 2, 150]
	else if (al === 'l' && d.ly === 'classic') { const q = Math.min(170, (H - top - tall - 20) / 2); P = [W - q - 10, H - q - 26, q] } else { const q = Math.min(170, (H - top - tall - 74) / 2); P = [W / 2, top + tall + 14 + q, q] }
	const [px, py, half] = [P[0], P[1], Math.max(20, P[2]) * (d.pz ?? 100) / 100]

	const paper = painter(d) // `P` is the picture's place here
	const { wrap, paint, words } = paper
	paper.part('bg').k.push({ raw: bg, now: bg })
	let inner = `<g data-p="bg"><rect width="${n1(W)}" height="${n1(H)}" fill="${bg}"/></g>`
	if (band) inner += wrap('band', paint(`<rect y="${n1(H - bh)}" width="${n1(W)}" height="${n1(bh)}" fill="${ac}"/>`, 'band'))
	if (side) inner += wrap('side', paint(`<rect x="${n1(W / 2)}" width="${n1(W / 2)}" height="${n1(H)}" fill="${ac}"/>`, 'side'))
	if (photo) {
		const z = Math.max(1, (d.pz ?? 100) / 100)
		// A photo fills the part it is in; the picture size zooms into it.
		const frame = full ? [0, 0, W, H] : band ? [0, 0, W, H - bh] : side ? [W / 2, 0, W / 2, H] : null
		if (frame) inner += wrap('pic', `<svg x="${n1(frame[0])}" y="${n1(frame[1])}" width="${n1(frame[2])}" height="${n1(frame[3])}">${paper.photo('pic', d.ph, frame[2] * (1 - z) / 2, frame[3] * (1 - z) / 2, frame[2] * z, frame[3] * z, false)}</svg>`)
		else inner += wrap('pic', paper.photo('pic', d.ph, px - half, py - half, half * 2, half * 2))
		if (full) inner += '<g pointer-events="none">' + Array.from({ length: 24 }, (_, i) => `<rect y="${n1(H * (0.3 + i * 0.7 / 24))}" width="${n1(W)}" height="${n1(H * 0.7 / 24 + 0.6)}" fill="#0A0F1C" opacity="${(0.82 * ((i + 1) / 24) ** 0.8).toFixed(3)}"/>`).join('') + '</g>'
	} else if (FIGURES[d.pic] || SHAPES[d.pic]) inner += wrap('pic', paper.figure('pic', d.pic, px, py, half, side ? ac : bg, side ? bg : ac))
	else if (d.pic === 'shape') inner += wrap('pic', paint(`<g transform="translate(${n1(px)} ${n1(py)}) scale(${(half / 108).toFixed(3)})"><circle r="100" fill="${side ? bg : ac}"/><path d="M-100 0A100 100 0 0 0 100 0Z" fill="${side ? ac : bg}" opacity=".32"/></g>`, 'pic'))

	const word = (id, text, y, s, t, spacing) => (text ? wrap(id, `<text x="${n1(x)}" y="${n1(y)}" font-size="${n1(s)}" font-family="${t.font[0]}" font-weight="${t.font[1]}" fill="${t.fill}" text-anchor="${anchor}" letter-spacing="${spacing}">${esc(text)}</text>`) : '')
	const th = { ...words('h', d.h ?? '', ct, [family, weight, cw]), font: [family, weight, cw] }
	const ts = words('sub', sub, cs, ['Geist, Inter, sans-serif', 500, 0.53])
	inner += word('h', l1, y1, size, th, -0.5) + word('h', l2, y2, size, th, -0.5) + word('sub', sub, y3, Math.min(17, room / Math.max(sub.length * ts.font[2], 1)), ts, 0)
	if (d.nm) {
		inner += wrap('name', nameTag(brand, x, H - 24, anchor, words('name', brand.name, ct, PLAIN)))
		if (brand.phone && al === 'l' && !side) inner += phone(paper, brand, W - 28, H - 24, ct)
	}
	return { W, H, bg, inner: stack(d, W, H, inner, paper.added(W, H, full ? '#FFFFFF' : tx) + extras(d, W, H, band ? bg : full ? '#FFFFFF' : side ? tx : ac, band ? 62 : H - 90, paper)), parts: paper.parts }
}

/* ---------- a clip of a video ---------- */
/** The logo as a small square: the picture, or the first letters of the name. */
const badge = (brand, x, y, s) => (isPicture(brand.logo) ? `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(s)}" height="${n1(s)}" rx="${n1(s * 0.22)}" fill="#FFFFFF"/>${picture(brand.logo, x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.88, 'preserveAspectRatio="xMidYMid meet"')}` : `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(s)}" height="${n1(s)}" rx="${n1(s * 0.22)}" fill="${hex(brand.c[0], '#2456F0')}"/><text x="${n1(x + s / 2)}" y="${n1(y + s * 0.68)}" text-anchor="middle" font-size="${n1(s * 0.52)}" font-family="Instrument Serif, Georgia, serif" fill="${ink(brand.c[0])}">${esc((brand.name ?? '').trim().split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase())}</text>`)
/** Words in as large a size as fits in `width` and at most `most` lines. */
function fit(text, [, , cw, k = 1], want, width, most) {
	if (!text?.trim()) return { lines: [], size: 0, high: 0 }
	let best
	for (let n = 1; n <= most; n++) { const lines = split(text, n); const size = Math.min(want * k, width / (Math.max(...lines.map((l) => l.length)) * cw)); if (!best || size > best.size * 1.04) best = { lines, size } }
	return { ...best, high: best.size * 1.04 * best.lines.length }
}
/** `d.sc`: larger words than on a post, away from what the apps cover. `d.film`: lies over a film, so it has no ground and no picture of its own. */
function drawClip(d, brand) {
	const wide = ratio(d.ra) > 1, square = !wide && ratio(d.ra) > 0.9, [W, H] = wide ? [400 * ratio(d.ra), 400] : [400, 400 / ratio(d.ra)]
	const [bg, tx, ac] = [hex(d.bg, '#2456F0'), hex(d.tx, '#FFFFFF'), hex(d.ac, '#DCE6FF')]
	const font = FONTS[d.ft] ?? FONTS.serif, big = (d.fz ?? 100) / 100, z = (d.pz ?? 100) / 100
	const photo = !d.film && d.pic === 'photo' && isPicture(d.ph), full = d.film || (d.ly === 'full' && photo)
	const ly = d.film ? d.ly : full ? 'full' : d.ly === 'band' || d.ly === 'side' ? 'band' : d.ly === 'stack' ? 'stack' : 'classic'
	const paper = painter(d), { wrap, paint, words } = paper
	paper.part('bg').k.push({ raw: bg, now: bg })
	let inner = d.film ? '' : `<g data-p="bg"><rect width="${n1(W)}" height="${n1(H)}" fill="${bg}"/></g>`
	const al = d.al === 'l' || d.al === 'm' || d.al === 'r' ? d.al : ly === 'stack' ? 'm' : 'l'
	const half = wide && (ly === 'classic' || ly === 'band') && !d.film
	const gap = W * (wide ? 0.07 : 0.075), room = half ? W * 0.45 : ly === 'stack' ? W - gap * 2.1 : W - gap * 2
	const x = al === 'l' ? gap : al === 'r' ? gap + room : half ? gap + room / 2 : W / 2
	const top = fit(d.h, font, { stack: 82, band: wide ? 62 : 58, full: 62 }[ly] * big || (wide ? 62 : square ? 54 : 71) * big, room, ly === 'band' && !wide ? 2 : ly === 'full' ? 3 : 4)
	const low = fit(d.sub, PLAIN, 23, room, 2), space = top.high && low.high ? 11 : 0, high = top.high + space + low.high
	const mark = d.end ? 83 : 0
	let y, on = [tx, ac], P = null
	if (ly === 'full') { y = H * (wide || square ? 0.9 : 0.775) - high; on = ['#FFFFFF', '#FFFFFF'] } else if (ly === 'stack') y = H * (wide ? 0.5 : 0.48) - (high + (mark && mark + 24)) / 2 + (mark && mark + 24)
	else if (half) { y = H * 0.52 - high / 2; P = [W * 0.77, H / 2, H * 0.3] } else if (ly === 'band') { y = H * 0.53 + 30; P = square ? [W / 2, H * (d.nm ? 0.35 : 0.27), W * (d.nm ? 0.18 : 0.21)] : [W / 2, H * (d.nm ? 0.363 : 0.3), W * (d.nm ? 0.255 : 0.33)]; on = [ink(ac), ink(ac)] } else { y = H * (d.nm ? 0.23 : 0.16); const from = y + high + 22; P = [W / 2, (from + H * 0.86) / 2, Math.min(W * 0.37, (H * 0.86 - from) / 2)] }
	if (d.film && ly !== 'stack') on = [tx, ac]
	const dark = '#0A0F1C'
	if (ly === 'full' && photo) {
		inner += wrap('pic', `<svg width="${n1(W)}" height="${n1(H)}">${paper.photo('pic', d.ph, W * (1 - z) / 2, H * (1 - z) / 2, W * z, H * z, false)}</svg>`)
		inner += `<g pointer-events="none"><defs><linearGradient id="clip-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark}" stop-opacity=".5"/><stop offset=".24" stop-color="${dark}" stop-opacity=".05"/><stop offset=".42" stop-color="${dark}" stop-opacity=".12"/><stop offset=".72" stop-color="${dark}" stop-opacity=".78"/><stop offset="1" stop-color="${dark}" stop-opacity=".86"/></linearGradient></defs><rect width="${n1(W)}" height="${n1(H)}" fill="url(#clip-shade)"/></g>`
	}
	if (ly === 'stack' && !d.film) inner += wrap('deco', paint(`<g opacity=".16"><circle cx="${n1(W * 0.92)}" cy="${n1(H * 0.12)}" r="136" fill="${ac}"/><circle cx="${n1(W * 0.06)}" cy="${n1(H * 0.9)}" r="176" fill="${ac}"/></g>`, 'deco'))
	if (ly === 'band' && !d.film) inner += wrap('band', paint(wide ? `<rect x="${n1(W * 0.56)}" width="${n1(W * 0.44)}" height="${n1(H)}" fill="${ac}"/>` : `<rect y="${n1(H * 0.53)}" width="${n1(W)}" height="${n1(H * 0.47)}" fill="${ac}"/>`, 'band'))
	if (P && !d.film && d.pic !== 'none') {
		const q = Math.max(20, P[2]) * z
		if (photo) inner += wrap('pic', paper.photo('pic', d.ph, P[0] - q, P[1] - q, q * 2, q * 2))
		else if (FIGURES[d.pic] || SHAPES[d.pic]) inner += wrap('pic', paper.figure('pic', d.pic, P[0], P[1], q * 1.1, bg, ly === 'band' && wide ? bg : ac))
		else { const [a, b] = ly === 'band' && wide ? [bg, ac] : [ac, bg]; paper.part('pic'); inner += wrap('pic', paint(`<g transform="translate(${n1(P[0])} ${n1(P[1])}) scale(${n2(q / 100)})"><circle r="100" fill="${a}"/><path d="M-100 0A100 100 0 0 0 100 0Z" fill="${b}" opacity=".32"/></g>`, 'pic')) }
	}
	const anchor = { l: 'start', m: 'middle', r: 'end' }[al]
	const write = (id, text, at, size, t) => wrap(id, `<text x="${n1(x)}" y="${n1(at)}" font-size="${n1(size)}" font-family="${t.font[0]}" font-weight="${t.font[1]}" fill="${t.fill}" text-anchor="${anchor}">${esc(text)}</text>`)
	const th = { ...words('h', d.h ?? '', on[0], font), font }, ts = words('sub', d.sub ?? '', on[1], PLAIN)
	if (mark) { paper.part('logo'); inner += wrap('logo', badge(brand, W / 2 - mark / 2, y - mark - 24, mark)) }
	top.lines.forEach((text, i) => { inner += write('h', text, y + top.size * (0.8 + i * 1.04), top.size, th) })
	low.lines.forEach((text, i) => { inner += write('sub', text, y + top.high + space + low.size * (0.8 + i * 1.04), low.size, ts) })
	if (d.nm && !d.end) {
		const s = 34, ny = H * (wide ? 0.09 : square ? 0.075 : 0.145), t = words('name', brand.name, d.film || full ? '#FFFFFF' : tx, PLAIN)
		inner += wrap('name', `<g>${badge(brand, gap, ny, s)}<text x="${n1(gap + s * 1.28)}" y="${n1(ny + s * 0.66)}" font-size="${n1(s * 0.46)}" font-weight="${t.font[1]}" font-family="${t.font[0]}" fill="${t.fill}">${esc(t.words)}</text></g>`)
	}
	return { W, H, bg: d.film ? 'none' : bg, inner: stack(d, W, H, inner, paper.added(W, H, on[0]) + extras(d, W, H, d.film || full ? '#FFFFFF' : ac, H * (wide ? 0.2 : 0.21), paper)), parts: paper.parts }
}

/** The drawing of a design for a brand: its size, its background colour and what is inside the <svg>. */
export function draw(d, brand) {
	if (d.src) {
		// The cover of a video has the shape of the video.
		const [W, H] = { '9:16': [360, 640], '16:9': [640, 360] }[d.ra] ?? [400, 400]
		return { W, H, bg: d.vid ? '#101114' : '#FFFFFF', inner: isPicture(d.src) || /^https?:\/\/[^"<>]+$/.test(d.src) ? picture(d.src, 0, 0, W, H, 'preserveAspectRatio="xMidYMid slice"') : '', parts: {} }
	}
	return d.sc ? drawClip(d, brand) : template(d.art) ? drawArt(d, brand) : d.art === 'kit' && d.kit ? drawKit(d, brand) : drawOwn(d, brand)
}

/** A template of the library, which the admin made: `d.kit` is the API's design, drawn in sheet.js. */
function drawKit(d, brand) {
	const H = d.ra === '4:5' ? 500 : 400
	const P = painter(d)
	P.part('bg')
	const { bg, ground, inner, line } = drawSheet(d, brand, P, { FONTS, isPicture, H })
	P.parts.bg.k.push({ raw: bg, now: bg })
	const nest = H > 400 ? (s) => `<svg y="50" width="400" height="400" viewBox="0 0 400 400" overflow="visible">${s}</svg>` : (s) => s
	return { W: 400, H, bg, inner: `<g data-p="bg">${ground}</g>` + stack(d, 400, H, `<g></g>${inner}`, P.added(400, H, line) + extras(d, 400, H, line, H - 90, P), nest), parts: P.parts }
}
/** What the pages show of a template of the library, in anyone's brand. */
export const showKit = (kit) => ({ art: 'kit', kit })
/** A new design from one. Its date or place is only an example, so it is left out, as the API does. */
export function fromKit(kit, brand) {
	const word = (role) => kit.elements.find((e) => e.role === role)?.text ?? '', [bg, tx, ac] = kitColors(kit, brand)
	const ph = kit.pics?.[kit.background.type === 'picture' ? kit.background.src : kit.elements.find((e) => e.type === 'picture')?.src] ?? ''
	return { ...fromTemplate('buns'), art: 'kit', tpl: 'kit', kit: { ...kit, elements: kit.elements.map((e) => (e.role === 'detail' ? { ...e, text: '' } : e)) }, h: word('headline'), sub: word('subline'), base: [bg, tx, ac], bg, tx, ac, pic: ph ? 'photo' : 'shape', ph: '' }
}

/** A new design from a template. */
export function fromTemplate(key) {
	const t = template(key)
	const [bg, tx, ac] = t.colors
	return { art: key, tpl: key, h: t.lines.join(' '), sub: t.sub ?? '', t: {}, bg, tx, ac, ft: '', fz: 100, al: 'o', pic: t.pic, ph: '', pz: 100, ly: 'classic', ra: '1:1', sk: 0, nm: true, br: false }
}
export const titleOf = (d) => { const h = (d.h ?? '').trim(); return h === h.toUpperCase() ? h.charAt(0) + h.slice(1).toLowerCase() : h }
