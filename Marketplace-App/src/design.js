// How a post's design is drawn. Every place that shows a design uses `draw`, so a change to a post or a brand is seen everywhere.
//
// A design is either a template with its own artwork ({ art: 'buns', h, sub, t, … }) or one drawn from its settings ({ ly, pic, … }).
import ART from './parts/art.json'
import { isPicture } from './images'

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
f (font), w (words), hide. Ids: bg, h, sub, name, phone, t<n> (other words), g<n> (pictures and shapes; g<n>.<m> is one part of it), pic, sk, br, x<n> (added text). */

/** The shapes of the artwork that belong together: [first, last, and which of its parts belong together]. The rest stand alone. */
const GROUPS = {
	buns: [[1, 1, [[1, 7], [8, 13], [14, 18]]]], cake: [[1, 1, [[3, 4]]]], two: [[2, 5]], hire: [[1, 2]], open: [[1, 6]], photo: [[1, 9]], chess: [[1, 32]], yoga: [[1, 4]],
	film: [[1, 2], [3, 9], [10, 12], [16, 30, [[17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30]]]],
	ask: [[3, 6], [7, 10], [11, 14], [15, 18]], poll: [[3, 6], [7, 10], [11, 14]], choir: [[1, 5], [6, 10], [11, 15], [16, 20], [21, 25]], friends: [[0, 0, [[0, 3]]]]
}
const known = new Map()
/** The outermost elements of a drawing. */
function tops(svg) {
	if (known.has(svg)) return known.get(svg)
	const out = []
	let depth = 0, from = 0
	for (const m of svg.matchAll(/<(\/?)\w+[^>]*?(\/?)>/g)) {
		if (!m[1] && !depth) from = m.index
		if (m[1]) depth--; else if (!m[2]) depth++
		if (!depth) out.push(svg.slice(from, m.index + m[0].length))
	}
	if (known.size > 300) known.clear()
	known.set(svg, out)
	return out
}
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
		return `<g data-${inside ? 'i' : 'p'}="${id}"${moved}>${box}${hex(o.b) ? `<g>${inner}</g>` : inner}</g>`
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
	/** Text a person added. */
	const added = (W, H, fill) => Object.keys(d.e ?? {}).filter((id) => /^x\d+$/.test(id)).map((id) => { const t = words(id, '', fill, FONTS.modern); return t.words.trim() ? wrap(id, `<text x="${n1(W / 2)}" y="${n1(H / 2)}" text-anchor="middle" font-size="30" font-family="${t.font[0]}" font-weight="${t.font[1]}" fill="${t.fill}">${esc(t.words)}</text>`) : '' }).join('')
	return { parts, own, part, paint, wrap, words, picture, added }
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
	inner += P.added(400, 400, lineFill ?? d.tx)
	const line = hex(recolored ? d.tx : lineFill, '#101114')
	if (H > 400) inner = `<g data-p="bg"><rect width="400" height="500" fill="${bg}"/></g><svg y="50" width="400" height="400" viewBox="0 0 400 400"><g data-p="bg">${ground}</g>${inner}</svg>`
	else inner = `<g data-p="bg">${ground}</g>${inner}`
	return { W: 400, H, bg, inner: inner + extras(d, 400, H, line, H - 90, P), parts: P.parts }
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
		paper.part('pic').photo = true
		if (frame) inner += wrap('pic', `<svg x="${n1(frame[0])}" y="${n1(frame[1])}" width="${n1(frame[2])}" height="${n1(frame[3])}">${picture(d.ph, frame[2] * (1 - z) / 2, frame[3] * (1 - z) / 2, frame[2] * z, frame[3] * z, 'preserveAspectRatio="xMidYMid slice"')}</svg>`)
		else inner += wrap('pic', picture(d.ph, px - half, py - half, half * 2, half * 2, 'preserveAspectRatio="xMidYMid slice" style="clip-path: inset(0 round 14px)"'))
		if (full) inner += '<g pointer-events="none">' + Array.from({ length: 24 }, (_, i) => `<rect y="${n1(H * (0.3 + i * 0.7 / 24))}" width="${n1(W)}" height="${n1(H * 0.7 / 24 + 0.6)}" fill="#0A0F1C" opacity="${(0.82 * ((i + 1) / 24) ** 0.8).toFixed(3)}"/>`).join('') + '</g>'
	} else if (FIGURES[d.pic]) { const f = FIGURES[d.pic](); inner += wrap('pic', `<g transform="translate(${n1(px)} ${n1(py)}) scale(${(half / 112).toFixed(3)})">${paper.picture('pic', /^<g transform[^>]*>/.test(f) && tops(f).length === 1 ? f : `<g>${f}</g>`, GROUPS[d.pic]?.[0][2])}</g>`) }
	else if (d.pic === 'shape') inner += wrap('pic', paint(`<g transform="translate(${n1(px)} ${n1(py)}) scale(${(half / 108).toFixed(3)})"><circle r="100" fill="${side ? bg : ac}"/><path d="M-100 0A100 100 0 0 0 100 0Z" fill="${side ? ac : bg}" opacity=".32"/></g>`, 'pic'))

	const word = (id, text, y, s, t, spacing) => (text ? wrap(id, `<text x="${n1(x)}" y="${n1(y)}" font-size="${n1(s)}" font-family="${t.font[0]}" font-weight="${t.font[1]}" fill="${t.fill}" text-anchor="${anchor}" letter-spacing="${spacing}">${esc(text)}</text>`) : '')
	const th = { ...words('h', d.h ?? '', ct, [family, weight, cw]), font: [family, weight, cw] }
	const ts = words('sub', sub, cs, ['Geist, Inter, sans-serif', 500, 0.53])
	inner += word('h', l1, y1, size, th, -0.5) + word('h', l2, y2, size, th, -0.5) + word('sub', sub, y3, Math.min(17, room / Math.max(sub.length * ts.font[2], 1)), ts, 0)
	if (d.nm) {
		inner += wrap('name', nameTag(brand, x, H - 24, anchor, words('name', brand.name, ct, PLAIN)))
		if (brand.phone && al === 'l' && !side) inner += phone(paper, brand, W - 28, H - 24, ct)
	}
	inner += paper.added(W, H, full ? '#FFFFFF' : tx)
	return { W, H, bg, inner: inner + extras(d, W, H, band ? bg : full ? '#FFFFFF' : side ? tx : ac, band ? 62 : H - 90, paper), parts: paper.parts }
}

/** The drawing of a design for a brand: its size, its background colour and what is inside the <svg>. */
export function draw(d, brand) {
	if (d.src) return { W: 400, H: 400, bg: '#FFFFFF', inner: isPicture(d.src) || /^https?:\/\/[^"<>]+$/.test(d.src) ? picture(d.src, 0, 0, 400, 400, 'preserveAspectRatio="xMidYMid slice"') : '', parts: {} }
	return template(d.art) ? drawArt(d, brand) : drawOwn(d, brand)
}

/** A new design from a template. */
export function fromTemplate(key) {
	const t = template(key)
	const [bg, tx, ac] = t.colors
	return { art: key, tpl: key, h: t.lines.join(' '), sub: t.sub ?? '', t: {}, bg, tx, ac, ft: '', fz: 100, al: 'o', pic: t.pic, ph: '', pz: 100, ly: 'classic', ra: '1:1', sk: 0, nm: true, br: false }
}
export const titleOf = (d) => { const h = (d.h ?? '').trim(); return h === h.toUpperCase() ? h.charAt(0) + h.slice(1).toLowerCase() : h }
