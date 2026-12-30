// The API's templates, drawn in the browser. A template there is a sheet of 1080 by 1080 with elements on it, in the colours of whoever
// uses it. This follows the API's own drawing (Designs/Renderer.cs) step by step, so what an admin edits is what users get.
import { ref, shallowReactive } from 'vue'

export const SIDE = 1080, SAFE = 56, MOST = 24
const K = 400 / SIDE // the app's own designs are 400 wide
const n1 = (x) => +x.toFixed(1)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
/** An address that may be put in a drawing: a picture as text, or one that is served. */
const safe = (src) => (/^data:image\/(png|jpeg|webp|gif)[;,][^"<>]*$/.test(src ?? '') || /^(https?:\/\/|\/)[^"'<>\s]+$/.test(src ?? '') ? esc(src) : '')

/* ---------- colours ---------- */
/** The brand the API shows templates in when nobody's brand is known. */
export const SAMPLE = { id: 'sample', name: 'Your business', c: ['#303F9F', '#1171EF', '#0F1B2D'], f: 'modern', phone: '', logo: '', photos: [] }
/** Colours by their part in a brand, so one template suits every brand: [name in the API, name for people]. */
export const TOKENS = [['primary', 'Main'], ['secondary', 'Accent'], ['primaryDark', 'Main, darker'], ['primaryLight', 'Main, very light'], ['secondaryLight', 'Accent, lighter'], ['white', 'White'], ['ink', 'Ink'], ['muted', 'Grey'], ['night', 'Night']]
const INK = '#192A3E'
const long = (c) => (/^#[0-9a-f]{3}$/i.test(c) ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c)
const isHex = (c) => /^#[0-9a-f]{6}$/i.test(c ?? '')
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const hexOf = (a) => '#' + a.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('').toUpperCase()
const mix = (a, b, k) => hexOf(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * k))
export function colorsOf(brand) {
	const [p, s] = [0, 1].map((i) => { const c = long(brand?.c?.[i] ?? ''); return isHex(c) ? c.toUpperCase() : SAMPLE.c[i] })
	return { primary: p, secondary: s, primaryDark: mix(p, '#000000', 0.25), primaryLight: mix(p, '#FFFFFF', 0.9), secondaryLight: mix(s, '#FFFFFF', 0.4), ink: INK, muted: '#566174', white: '#FFFFFF', night: '#0F1B2D' }
}
const light = (c) => { const [r, g, b] = rgb(c).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const contrast = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/** The colour asked for, or white or ink where it could not be read. */
const readable = (want, behind) => (contrast(want, behind) >= 3 ? want : contrast('#FFFFFF', behind) >= contrast(INK, behind) ? '#FFFFFF' : INK)

/* ---------- measuring words ---------- */
const drawn = ref(0) // goes up when the font has arrived, so everything is drawn again with the right widths
let asked = false, pen
const widths = new Map()
function askFont() {
	if (asked || !document.fonts) return
	asked = true
	Promise.all([400, 500, 700, 900].map((w) => document.fonts.load(`${w} 40px Roboto`))).then(() => { widths.clear(); drawn.value++ }).catch(() => { asked = false })
}
const weightOf = (w) => [400, 500, 700, 800].reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a))
const roboto = (w) => { const n = weightOf(w ?? 400); return ["Roboto, 'Noto Sans', sans-serif", n === 800 ? 900 : n, 0.52] }
function width(text, px, [family, weight]) {
	const key = `${weight} ${family}|${text}`
	if (!widths.has(key)) { pen ??= document.createElement('canvas').getContext('2d'); pen.font = `${weight} 100px ${family}`; if (widths.size > 4000) widths.clear(); widths.set(key, pen.measureText(text).width) }
	return widths.get(key) * px / 100
}
const LINE = 1.18
function wrap(text, max, px, font) {
	const lines = []
	let line = ''
	for (const word of text.split(/\s+/).filter(Boolean)) { const test = line ? `${line} ${word}` : word; if (!line || width(test, px, font) <= max) line = test; else { lines.push(line); line = word } }
	return line ? [...lines, line] : lines
}
const shorten = (text, room, px, font) => { if (width(text, px, font) <= room) return text; let kept = ''; for (const c of text) { if (width(kept + c + '…', px, font) > room) break; kept += c } return kept.trimEnd() + '…' }
/** The largest size at which the words fit their box, with lines of about the same length. */
function fit(text, w, h, size, font) {
	for (let px = size; px >= 24; px -= 2) {
		const lines = wrap(text, w, px, font)
		if (lines.length * px * LINE > h + 2 || lines.some((l) => width(l, px, font) > w + 1)) continue
		let best = lines
		for (let x = w * 0.95; lines.length > 1 && x > w * 0.55; x -= w * 0.05) { const next = wrap(text, x, px, font); if (next.length !== lines.length || next.some((l) => width(l, px, font) > x)) break; best = next }
		return { lines: best, px }
	}
	let small = wrap(text, w, 24, font).map((l) => shorten(l, w, 24, font))
	const max = Math.max(1, Math.floor(h / (24 * LINE)))
	if (small.length > max) { small = small.slice(0, max); small[max - 1] = shorten(small[max - 1].replace(/…$/, '') + ' …', w, 24, font) }
	return { lines: small, px: 24 }
}

/* ---------- photos: how light they are, for the words on them ---------- */
const tints = shallowReactive(new Map())
function tintOf(src) {
	if (tints.has(src)) return tints.get(src)
	tints.set(src, null)
	const image = new Image()
	image.onload = () => { try { const c = Object.assign(document.createElement('canvas'), { width: 12, height: 12 }), p = c.getContext('2d'); p.drawImage(image, 0, 0, 12, 12); const { data } = p.getImageData(0, 0, 12, 12); tints.set(src, Array.from({ length: 144 }, (_, i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]])) } catch { /* another site's picture: the usual guess stays */ } }
	image.src = src
	return null
}

/* ---------- elements ---------- */
/** The words a template can hold: one of each. `most` letters, as the API counts them. */
export const ROLES = {
	headline: { name: 'Headline', most: 90, text: 'Your headline', x: 84, y: 300, w: 912, h: 340, size: 100, weight: 700, color: 'ink', valign: 'bottom' },
	subline: { name: 'Second line', most: 140, text: 'A line that says a little more', x: 84, y: 670, w: 912, h: 130, size: 44, weight: 400, color: 'muted', valign: 'top' },
	badge: { name: 'Label', most: 28, text: 'New', x: 84, y: 200, w: 300, h: 70, size: 34, weight: 700, color: 'white', fill: 'primary', radius: 35, align: 'center', valign: 'middle', uppercase: true },
	detail: { name: 'Date or place', most: 90, text: 'Saturday, 10 am', x: 84, y: 820, w: 560, h: 84, size: 38, weight: 500, color: 'ink', valign: 'middle' },
	cta: { name: 'Button', most: 32, text: 'Book now', x: 84, y: 820, w: 380, h: 96, size: 40, weight: 700, color: 'white', fill: 'primary', radius: 48, align: 'center', valign: 'middle' }
}
export const SHAPES = { rect: 'Box', circle: 'Circle', triangle: 'Corner', ring: 'Outline', dots: 'Dots', cross: 'Cross', quote: 'Quote' }
export const nameOf = (el) => (el.type === 'text' ? ROLES[el.role]?.name ?? 'Text' : el.type === 'picture' ? 'Picture' : el.type === 'brand' ? 'Logo and name' : SHAPES[el.shape] ?? 'Shape')
/** What each element is called on the user's side, where the pieces of any design have ids (see design.js). */
export const pieceOf = (el, i) => ({ headline: 'h', subline: 'sub', badge: 't1', detail: 't2', cta: 't3', picture: 'pic', brand: 'name' }[el.role] ?? 'g' + i)
export const blank = () => ({ version: 1, background: { type: 'solid', color: 'primaryLight', color2: 'secondary', angle: 45, scrim: 0 }, elements: [{ id: 'headline', type: 'text', role: 'headline', align: 'left', uppercase: false, radius: 20, ...pick(ROLES.headline) }, { id: 'brand', type: 'brand', role: 'brand', x: 84, y: 880, w: 860, h: 110, align: 'left', showLogo: true, showName: true }] })
function pick({ name, most, ...rest }) { void name; void most; return rest }
export const freshText = (role, id) => ({ id, type: 'text', role, align: 'left', uppercase: false, radius: 20, ...pick(ROLES[role]) })

/** The background, headline and accent that a brand gives this template. */
export function kitColors(kit, brand) {
	const all = colorsOf(brand), of = (c, or) => all[c] ?? (isHex(c) ? c.toUpperCase() : or), bg = kit.background.type === 'picture' ? all.night : of(kit.background.color, '#FFFFFF')
	const head = kit.elements.find((e) => e.role === 'headline'), tx = readable(of(head?.color, INK), bg)
	const loud = kit.elements.map((e) => (e.type === 'text' ? e.fill : e.type === 'shape' && e.opacity > 0.3 ? e.color : null)).filter(Boolean).map((c) => of(c, tx)).find((c) => c !== bg && c !== '#FFFFFF')
	return [bg, tx, loud ?? tx]
}

/** Draws a template with the painter of design.js. Gives the ground, what lies on it, and the colour of its lines. */
export function drawSheet(d, brand, P, { FONTS, isPicture, H }) {
	void drawn.value
	askFont()
	const kit = d.kit, all = colorsOf(brand), pics = kit.pics ?? {}
	// Someone chose other colours for their post: they take the place of the brand's.
	const own = d.base && ['bg', 'tx', 'ac'].some((k, i) => isHex(d[k]) && d[k] !== d.base[i]) ? { bg: d.bg, tx: d.tx, ac: d.ac } : null
	const color = (c, part) => { const now = all[c] ?? (isHex(c) ? c.toUpperCase() : '#FFFFFF'); return !own ? now : part === 'shape' ? (now === '#FFFFFF' ? now : own.ac) : own[part] }
	const out = [], under = []
	const s = (x) => n1(x * K)

	/* the ground */
	const bg = kit.background, photo = d.ph && isPicture(d.ph) ? d.ph : pics[bg.src], src = bg.type === 'picture' ? safe(photo) : '', c1 = color(bg.color, 'bg'), c2 = own ? mix(own.bg, light(own.bg) > 0.4 ? '#FFFFFF' : '#000000', 0.3) : color(bg.color2, 'bg')
	const angle = (bg.angle ?? 45) * Math.PI / 180, reach = (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle))) / 2, [dx, dy] = [Math.cos(angle) * reach, Math.sin(angle) * reach]
	const scrim = bg.type === 'picture' ? bg.scrim ?? 0 : 0
	const uid = `${bg.type[0]}${c1.slice(1)}${c2.slice(1)}${Math.round(bg.angle ?? 0)}`
	let ground = `<rect width="400" height="${H}" fill="${c1}"/>`
	if (bg.type === 'gradient') ground = `<defs><linearGradient id="kg-${uid}" x1="${(0.5 - dx).toFixed(3)}" y1="${(0.5 - dy).toFixed(3)}" x2="${(0.5 + dx).toFixed(3)}" y2="${(0.5 + dy).toFixed(3)}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="400" height="${H}" fill="url(#kg-${uid})"/>`
	const empty = (id, x, y, w, h, r = 0) => `<defs><linearGradient id="ke-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5C6F8F"/><stop offset="1" stop-color="#2A3A55"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#ke-${id})"/><g transform="translate(${n1(x + w / 2)} ${n1(y + h / 2)}) scale(${n1(Math.min(w, h) / 130)})" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2.4" stroke-linejoin="round"><rect x="-17" y="-14" width="34" height="28" rx="4"/><circle cx="-7" cy="-5" r="3"/><path d="M-15 11 -5 2 1 6 8-2 16 6"/></g>`
	if (bg.type === 'picture') {
		ground = src ? `<image href="${src}" width="400" height="${H}" preserveAspectRatio="xMidYMid slice"/>` : empty('bg', 0, 0, 400, H)
		if (scrim > 0) ground += `<defs><linearGradient id="ks-${Math.round(scrim * 100)}" x1="0" y1="0" x2="0" y2="1">${[[0, 0.2], [0.5, 0.65], [1, 1]].map(([at, k]) => `<stop offset="${at}" stop-color="#0A1220" stop-opacity="${(scrim * k).toFixed(3)}"/>`).join('')}</linearGradient></defs><rect width="400" height="${H}" fill="url(#ks-${Math.round(scrim * 100)})"/>`
	}
	const tint = src && tintOf(photo)
	const groundAt = (x, y) => {
		const u = Math.max(0, Math.min(0.999, x / SIDE)), v = Math.max(0, Math.min(0.999, y / SIDE))
		if (bg.type === 'solid') return rgb(c1)
		if (bg.type === 'gradient') { const k = Math.max(0, Math.min(1, ((u - 0.5) * Math.cos(angle) + (v - 0.5) * Math.sin(angle)) / (2 * reach) + 0.5)); return rgb(c1).map((a, i) => a + (rgb(c2)[i] - a) * k) }
		const base = tint ? tint[Math.floor(v * 12) * 12 + Math.floor(u * 12)] : src ? [120, 124, 132] : [92, 111, 143].map((a, i) => a + ([42, 58, 85][i] - a) * (u + v) / 2)
		const k = scrim * (v < 0.5 ? 0.2 + 0.9 * v : 0.65 + 0.7 * (v - 0.5))
		return base.map((a, i) => a + ([10, 18, 32][i] - a) * k)
	}
	/** The colour that is already there, on average, under a box. */
	const behind = (x, y, w, h) => {
		const sum = [0, 0, 0]
		for (let i = 0; i < 48; i++) {
			const px = Math.max(0, Math.min(SIDE - 1, x + w * ((i % 8) + 0.5) / 8)), py = Math.max(0, Math.min(SIDE - 1, y + h * (Math.floor(i / 8) + 0.5) / 6))
			let c = groundAt(px, py)
			for (const u of under) if (u.has(px, py)) { const t = u.at ? u.at(px, py) : u.c; c = c.map((a, j) => a + (t[j] - a) * u.o) }
			c.forEach((a, j) => { sum[j] += a / 48 })
		}
		return hexOf(sum)
	}
	const boxed = (x, y, w, h) => (px, py) => px >= x && px < x + w && py >= y && py < y + h

	/* what lies on it */
	const write = (id, text, el, fill, font, want) => {
		const pad = el.fill ? 24 : 0, { lines, px } = fit(text, el.w - pad * 2, el.h, want, font)
		const high = lines.length * px * LINE, top = el.valign === 'bottom' ? el.y + el.h - high : el.valign === 'middle' ? el.y + (el.h - high) / 2 : el.y
		const x = el.align === 'center' ? el.x + el.w / 2 : el.align === 'right' ? el.x + el.w - pad : el.x + pad, anchor = { center: 'middle', right: 'end' }[el.align] ?? 'start'
		return lines.map((line, i) => `<text x="${s(x)}" y="${s(top + (i + 0.5) * px * LINE + px * 0.3418)}" text-anchor="${anchor}" font-size="${(px * K).toFixed(2)}" font-family="${font[0]}" font-weight="${font[1]}" fill="${fill}">${esc(line)}</text>`).join('')
	}
	const SIDES = { l: 'left', m: 'center', r: 'right' }
	const texts = kit.elements
	const list = d.sub?.trim() && !texts.some((e) => e.role === 'subline') ? [...texts, (() => { const head = texts.find((e) => e.role === 'headline'); return { type: 'text', role: 'subline', x: head?.x ?? 84, y: Math.min(960, (head?.y ?? 400) + (head?.h ?? 200) + 16), w: head?.w ?? 912, h: 90, size: 42, weight: 400, color: head?.color ?? 'ink', align: head?.align ?? 'left', valign: 'top' } })()] : texts
	list.forEach((raw, i) => {
		const id = pieceOf(raw, i)
		let el = raw
		const box = [el.x, el.y, el.w, el.h]
		if (el.type === 'shape') {
			const c = color(el.color, 'shape'), o = el.opacity ?? 1, [x, y, w, h] = box.map(s), r = n1(Math.min((el.radius ?? 0), Math.min(el.w, el.h) / 2) * K), look = `fill="${c}" opacity="${o}"`
			const right = el.x + el.w / 2 >= SIDE / 2, low = el.y + el.h / 2 >= SIDE / 2
			let inner = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${look}/>`, has = boxed(...box)
			if (el.shape === 'circle') { inner = `<ellipse cx="${s(el.x + el.w / 2)}" cy="${s(el.y + el.h / 2)}" rx="${s(el.w / 2)}" ry="${s(el.h / 2)}" ${look}/>`; has = (px, py) => ((px - el.x - el.w / 2) / (el.w / 2)) ** 2 + ((py - el.y - el.h / 2) / (el.h / 2)) ** 2 <= 1 }
			else if (el.shape === 'triangle') { const cx = right ? x + w : x, cy = low ? y + h : y; inner = `<path d="M${n1(cx)} ${n1(cy)}L${n1(right ? x : x + w)} ${n1(cy)}L${n1(cx)} ${n1(low ? y : y + h)}Z" ${look}/>`; has = (px, py) => { const u = (right ? el.x + el.w - px : px - el.x) / el.w, v = (low ? el.y + el.h - py : py - el.y) / el.h; return u >= 0 && v >= 0 && u + v <= 1 } }
			else if (el.shape === 'ring') { inner = `<rect x="${s(el.x + 3)}" y="${s(el.y + 3)}" width="${s(Math.max(1, el.w - 6))}" height="${s(Math.max(1, el.h - 6))}" rx="${r}" fill="none" stroke="${c}" stroke-width="${s(6)}" opacity="${o}"/>`; has = null }
			else if (el.shape === 'dots') { let q = 7; const next = () => { q = (q * 9301 + 49297) % 233280; return q / 233280 }; inner = `<g fill="${c}">${Array.from({ length: Math.round(Math.max(6, el.w * el.h / 25000)) }, () => { const rr = 5 + next() * 16, oo = o * (0.4 + next() * 0.6), px = el.x + next() * el.w, py = el.y + next() * el.h; return `<circle cx="${s(px)}" cy="${s(py)}" r="${s(rr)}" opacity="${oo.toFixed(2)}"/>` }).join('')}</g>`; has = null }
			else if (el.shape === 'cross') { const t = Math.min(el.w, el.h) * 0.28, mx = el.x + el.w / 2, my = el.y + el.h / 2; inner = `<g ${look}><rect x="${s(mx - t / 2)}" y="${y}" width="${s(t)}" height="${h}" rx="2.2"/><rect x="${x}" y="${s(my - t / 2)}" width="${w}" height="${s(t)}" rx="2.2"/></g>`; has = null }
			else if (el.shape === 'quote') { const px = el.h * 1.9; inner = `<text x="${x}" y="${s(el.y + px * 0.78)}" font-size="${s(px)}" font-family="${roboto(800)[0]}" font-weight="900" ${look}>“</text>`; has = null }
			if (el.shadow) inner = `<defs><filter id="k-sd" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4.4" stdDeviation="6.7" flood-color="#192A3E" flood-opacity=".16"/></filter></defs><g filter="url(#k-sd)">${inner}</g>`
			if (has) under.push({ has, c: rgb(c), o })
			out.push(P.wrap(id, P.paint(inner, id)))
		} else if (el.type === 'picture') {
			const [x, y, w, h] = box.map(s), r = n1(Math.min(el.radius ?? 0, Math.min(el.w, el.h) / 2) * K), pic = d.ph && isPicture(d.ph) ? d.ph : pics[el.src]
			if (isPicture(pic)) out.push(P.wrap(id, r ? `<g style="clip-path: inset(0 round ${r}px)">${P.photo(id, pic, x, y, w, h, false)}</g>` : P.photo(id, pic, x, y, w, h, false)))
			else out.push(P.wrap(id, safe(pic) ? `<image href="${safe(pic)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" style="clip-path: inset(0 round ${r}px)"/>` : empty('pic' + i, x, y, w, h, r)))
			under.push({ has: boxed(...box), c: [120, 124, 132], o: 1 })
		} else if (el.type === 'brand') {
			if (d.nm === false) return
			const logo = el.showLogo !== false && isPicture(brand.logo) ? brand.logo : '', high = Math.min(el.h, 130), gap = high * 0.2, px = high * 0.375, top = el.y + el.h / 2 - high / 2, font = roboto(700)
			const now = P.words(id, el.showName !== false ? brand.name ?? '' : '', '#FFFFFF', font), name = now.words.trim() ? shorten(now.words, el.w - (logo ? high + gap : 0), px, now.font) : ''
			if (!logo && !name) return
			const total = (logo ? high : 0) + (logo && name ? gap : 0) + (name ? width(name, px, now.font) : 0)
			let x = el.align === 'center' ? el.x + (el.w - total) / 2 : el.align === 'right' ? el.x + el.w - total : el.x
			const c = P.words(id, el.showName !== false ? brand.name ?? '' : '', readable(INK, behind(x, top, total, high)), font)
			let inner = ''
			if (logo) { inner = `<rect x="${s(x)}" y="${s(top)}" width="${s(high)}" height="${s(high)}" rx="${s(high * 0.21)}" fill="#FFFFFF"/><image href="${logo}" x="${s(x + high * 0.125)}" y="${s(top + high * 0.125)}" width="${s(high * 0.75)}" height="${s(high * 0.75)}" preserveAspectRatio="xMidYMid meet"/>`; x += high + gap }
			if (name) inner += `<text x="${s(x)}" y="${s(top + high / 2 + px * 0.3418)}" font-size="${(px * K).toFixed(2)}" font-family="${c.font[0]}" font-weight="${c.font[1]}" fill="${c.fill}">${esc(name)}</text>`
			out.push(P.wrap(id, inner))
		} else {
			const main = id === 'h' || id === 'sub', big = id === 'h' ? (d.fz ?? 100) / 100 : 1
			if (main && SIDES[d.al]) el = { ...el, align: SIDES[d.al] }
			if (big > 1) { const h = Math.min(SIDE, el.h * big); el = { ...el, y: Math.max(0, el.valign === 'bottom' ? el.y + el.h - h : el.valign === 'middle' ? el.y + (el.h - h) / 2 : el.y), h } }
			const said = id === 'h' ? d.h ?? el.text : id === 'sub' ? d.sub ?? el.text : el.text ?? '', font = (id === 'h' && FONTS[d.ft]) || roboto(el.weight)
			const back = el.fill ? color(el.fill, 'ac') : '', fill = readable(own && !el.fill ? own.tx : color(el.color, el.fill ? 'bg' : 'tx'), back || behind(el.x, el.y, el.w, el.h))
			const now = P.words(id, said, fill, font), words = el.uppercase ? now.words.toUpperCase() : now.words
			if (!words.trim()) return
			const chosen = id === 'h' ? font : now.font
			out.push(P.wrap(id, (back ? `<rect x="${s(el.x)}" y="${s(el.y)}" width="${s(el.w)}" height="${s(el.h)}" rx="${n1(Math.min(el.radius ?? 20, Math.min(el.w, el.h) / 2) * K)}" fill="${back}"/>` : '') + write(id, words, el, now.fill, chosen, el.size * big)))
			if (back) under.push({ has: boxed(...box), c: rgb(back), o: 1 })
		}
	})
	return { bg: c1, ground, inner: out.join(''), line: own?.tx ?? kitColors(kit, brand)[1] }
}
