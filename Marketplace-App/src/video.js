// The video editor. One function paints any moment of the video on a canvas: the preview, playing and the downloaded file all use it.
import { computed, reactive } from 'vue'
import { oops, say } from './actions'
import { PALETTES, ideas, palette } from './create'
import { fitted, ink } from './design'
import { changeFor, desk } from './editor'
import { MOVES, holdOf, onReady, paintClip, readyFor } from './film'
import { readPicture, toBlob } from './images'
import { go } from './router'
import { clipDesign, linesFor, raOf, recolour } from './script'
import { brandOf, copy, db, dropFile, filesKept, initials, keepFile, newId, newPost, readFile } from './store'

const first = () => ({ ...ideas({ type: 'reel', text: 'Plant swap this Saturday. Bring a friend' }, 1)[0], sample: true })
/** The design over a film or picture of the person's own: words on a soft shade. */
const over = (type, o = {}) => clipDesign({ film: true, pic: 'none', ly: 'classic', bg: '#1A1024', tx: '#FFFFFF', ac: '#FFFFFF', ft: 'serif', ra: raOf(type), nm: true, h: '', ...o, ov: o.h || o.sub ? { k: 'down', c: '#18081E', o: 0.8 } : null })
/** A video from before its clips could be changed one by one. */
function renew(v) {
	const OLD = { top: 'classic', big: 'stack', band: 'band', photo: 'full' }
	for (const c of v.clips) if (!c.d) { const x = c.scene, ph = v.photos?.[x?.ph] ?? ''; c.d = x ? clipDesign({ h: x.h, sub: x.sub, bg: x.bg, tx: x.tx, ac: x.ac, ft: x.ft, fz: v.fz ?? 100, ra: raOf(v.type), nm: v.logo, end: x.role === 'end', pic: ph ? 'photo' : x.pic, ph, ly: OLD[x.ly] ?? 'classic' }) : over(v.type, { h: v.h ?? '', sub: v.sub ?? '', nm: v.logo !== false }); c.role = x?.role ?? ''; delete c.scene }
	for (const k of ['h', 'sub', 'photos', 'logo', 'fz', 'was']) delete v[k]
	v.v = 2
}
const now = () => { const v = (db.video ??= first()); if (v.v !== 2) { if (v.sample) return Object.assign(v, first()); renew(v) } return v }
export const video = new Proxy({}, { get: (_, k) => now()[k], set: (_, k, x) => { now()[k] = x; return true } })
/** The person's own last video, if there is one. */
export const mine = computed(() => (db.video && !db.video.sample && db.video.clips.length ? now() : null))
export { MOVES, holdOf }
export const run = reactive({ playing: false, at: 0, ready: 0, saving: '' })
export const sel = computed(() => video.clips.find((c) => c.id === video.sel) ?? video.clips[0])
export const lengthOf = (film) => film.clips.reduce((sum, c) => sum + c.len, 0) + (film.intro ? 1 : 0) + (film.outro ? 2 : 0)
export const sizeOf = (film) => (film.type === 'video' ? [1280, 720] : [720, 1280])
export const total = computed(() => lengthOf(video))
export const size = computed(() => sizeOf(video))
onReady(() => { run.ready++ })
const media = new Map() // clip id → the picture or film itself

const event = (el, name) => new Promise((done, fail) => { el.addEventListener(name, done, { once: true }); el.addEventListener('error', () => fail(new Error('This file could not be opened in this browser. MP4 films and JPG or PNG pictures work best.')), { once: true }) })
async function open(blob) {
	const src = URL.createObjectURL(blob)
	if (blob.type.startsWith('video/')) {
		const el = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src })
		const loaded = event(el, 'loadeddata')
		el.load()
		await loaded
		return el
	}
	const el = new Image()
	el.src = src
	await el.decode()
	return el
}
const thumb = (el) => { const c = Object.assign(document.createElement('canvas'), { width: 300, height: 400 }); cover(c.getContext('2d'), el, 300, 400); return c.toDataURL('image/jpeg', 0.7) }

async function add(blob, len) {
	const el = await open(blob)
	const id = newId()
	const long = Number.isFinite(el.duration) ? el.duration : 0
	media.set(id, el)
	await keepFile(id, blob)
	video.clips.push({ id, len: len ?? (long ? Math.max(1, Math.min(10, Math.round(long))) : 3), long, pic: thumb(el), role: '', d: over(video.type) })
	return id
}
/** Adds the person's own films and pictures. The first ones take the place of the sample. */
export async function addClips(files) {
	let added = ''
	for (const file of files) {
		if (video.clips.filter(() => !video.sample).length >= 12) { say('A video can have up to 12 clips.', null, true); break }
		try {
			if (file.size > 200_000_000) throw new Error('Please choose clips smaller than 200 MB.')
			const blob = file.type.startsWith('image/') ? await toBlob(await readPicture(file)) : file
			if (!file.type.startsWith('video/') && !file.type.startsWith('image/')) throw new Error('Please choose a film or a picture.')
			if (video.sample) Object.assign(db.video, { clips: [], sample: false, cover: '', about: '', caption: '' })
			else if (!added) step()
			added = await add(blob)
		} catch (error) { oops(error) }
	}
	if (added) { show(added); say(files.length > 1 ? 'Your clips are added' : 'Your clip is added') }
	return !!added
}
let opening, swept = false // files of clips that were removed last time are thrown away once
export const openVideo = () => (opening ??= (async () => {
	if (!swept) { swept = true; const used = new Set(video.clips.map((c) => c.id)); for (const id of await filesKept().catch(() => [])) if (!used.has(id)) dropFile(id) }
	for (const c of [...video.clips]) if (c.d.film && !media.has(c.id)) {
		const blob = await readFile(c.id).catch(() => null)
		try { if (!blob) throw 0; media.set(c.id, await open(blob)) } catch { video.clips.splice(video.clips.indexOf(c), 1) }
	}
	if (!video.clips.length) { db.video = null; now()
	}
	run.ready++
})().catch(oops).finally(() => { opening = null }))

export const startOf = (id, film = video) => { let t = film.intro ? 1 : 0; for (const c of film.clips) { if (c.id === id) break; t += c.len } return t }
function find(t, film) {
	if (film.intro) { if (t < 1) return { part: 'intro', t }; t -= 1 }
	for (const [i, clip] of film.clips.entries()) { if (t < clip.len) return { clip, t, before: film.clips[i - 1] }; t -= clip.len }
	const last = film.clips.at(-1)
	return film.outro ? { part: 'outro', t } : { clip: last, t: last?.len ?? 0 }
}
function cover(pen, el, W, H) {
	const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight
	const k = Math.max(W / w, H / h)
	pen.drawImage(el, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k)
}
const logos = new Map()
const logo = (src) => { if (!src) return null; if (!logos.has(src)) { const el = new Image(); el.src = src; el.onload = () => { run.ready++ }; logos.set(src, el) } const el = logos.get(src); return el.complete && el.naturalWidth ? el : null }
function mark(pen, brand, x, y, s) {
	pen.save(); pen.beginPath(); pen.roundRect(x, y, s, s, s * 0.22); pen.clip()
	const el = logo(brand.logo)
	pen.fillStyle = el ? '#fff' : brand.c[0]; pen.fillRect(x, y, s, s)
	if (el) { const k = Math.min(s / el.naturalWidth, s / el.naturalHeight); pen.drawImage(el, x + (s - el.naturalWidth * k) / 2, y + (s - el.naturalHeight * k) / 2, el.naturalWidth * k, el.naturalHeight * k) } else { pen.fillStyle = ink(brand.c[0]); pen.font = `${s * 0.52}px 'Instrument Serif', Georgia, serif`; pen.textAlign = 'center'; pen.fillText(initials(brand.name), x + s / 2, y + s * 0.68) }
	pen.restore()
}
/** Paints the moment `t` (seconds). */
export function paint(pen, t, film = video) {
	const [W, H] = sizeOf(film)
	const u = Math.min(W, H) / 720
	const brand = brandOf()
	const now = find(t, film)
	pen.textAlign = 'left'
	pen.globalAlpha = 1
	if (now.part) {
		pen.fillStyle = brand.c[0]; pen.fillRect(0, 0, W, H)
		mark(pen, brand, W / 2 - 80 * u, H / 2 - 150 * u, 160 * u)
		pen.fillStyle = ink(brand.c[0]); pen.textAlign = 'center'
		pen.font = `${68 * u}px 'Instrument Serif', Georgia, serif`; pen.fillText(brand.name, W / 2, H / 2 + 90 * u, W * 0.9)
		if (now.part === 'outro' && brand.phone) { pen.font = `500 ${34 * u}px Geist, Inter, sans-serif`; pen.fillText(brand.phone, W / 2, H / 2 + 146 * u, W * 0.9) }
		return now
	}
	if (now.clip) paintClip(pen, now.clip, now.t, W, H, (c) => { pen.fillStyle = '#1A1024'; pen.fillRect(0, 0, W, H); const el = media.get(c.id); if (el) cover(pen, el, W, H) }, now.before, film.clips.indexOf(now.clip))
	return now
}
/** The film of a clip by itself, for the page where it is edited. */
export function ground(pen, c) { const [W, H] = size.value; pen.fillStyle = '#1A1024'; pen.fillRect(0, 0, W, H); const el = media.get(c.id); if (el) cover(pen, el, W, H) }

let frame = 0, playing = null
function follow(now) { // the film of the clip on screen runs, all others wait
	const id = now.clip?.id
	if (playing && playing !== id) media.get(playing)?.pause?.()
	const el = media.get(id)
	if (el?.play && playing !== id) { el.currentTime = 0; el.loop = true; el.play().catch(() => {}) }
	playing = id
}
export function stop() { cancelAnimationFrame(frame); media.get(playing)?.pause?.(); playing = null; run.playing = false }
function roll(pen, from, end) {
	stop()
	run.playing = true
	const began = performance.now() - from * 1000
	const step = () => {
		const t = (performance.now() - began) / 1000
		if (t >= total.value) { run.at = 0; stop(); return end?.() }
		run.at = t
		follow(paint(pen, t))
		frame = requestAnimationFrame(step)
	}
	step()
}
export async function play(pen) {
	if (run.playing) return stop()
	const from = startOf(sel.value.id)
	await readyFor(video.clips, pen.canvas.width, pen.canvas.height)
	roll(pen, from === (video.intro ? 1 : 0) ? 0 : from, () => show(video.clips[0].id))
}
/** Shows one clip, still. */
export function show(id) { stop(); video.sel = id; if (sel.value) run.at = startOf(sel.value.id) }

/* ---------- changing it ---------- */
const history = reactive({ past: [], next: [], last: '' })
export const canUndo = computed(() => history.past.length > 0)
export const canRedo = computed(() => history.next.length > 0)
/** Remembers the video as it is, before a change. Changes with the same name count as one. */
function step(name = '') {
	if (name && name === history.last) return
	history.past.push(copy(db.video))
	if (history.past.length > 40) history.past.shift()
	Object.assign(history, { last: name, next: [] })
	db.video.sample = false
}
function turnTo(from, to) { if (!from.length) return; const at = video.sel; to.push(copy(db.video)); db.video = from.pop(); history.last = ''; show(video.clips.some((c) => c.id === at) ? at : video.sel) }
export const undo = () => turnTo(history.past, history.next)
export const redo = () => turnTo(history.next, history.past)
/** Changes something of the whole video. */
export function set(o, name) { step(name); Object.assign(db.video, o); if (o.type) for (const c of db.video.clips) c.d.ra = raOf(o.type); if (sel.value) show(sel.value.id) }
const ui = reactive({ tab: 'pic', adding: false, ask: '', note: '' })
const SAME = /^(h|sub|bg|tx|ac|fz|pz|bg,tx,ac)$/
/** The desk at which the clip on screen is changed, with the same tools as a post. */
export const clipDesk = desk({
	d: computed(() => sel.value.d), may: () => true, ui, ask,
	change(o, name = '', quiet = false) {
		const d = sel.value.d
		if (!quiet) { const keys = name || Object.keys(o).join(); step(name || SAME.test(keys) ? `${sel.value.id} ${keys}` : ''); stop(); ui.note = '' }
		Object.assign(d, fitted(d, o))
		return true
	}
})
/** Gives every clip what this one has: its colours, its layout, its picture, its effects, or a piece that was added to it. */
export function spread(what, id) {
	const { d } = sel.value
	const KEYS = { color: ['bg', 'tx', 'ac'], layout: ['ly', 'al'], pic: ['pic', 'ph', 'pz'], fx: ['ov', 'sk', 'br', 'nm'], font: ['ft', 'fz'] }
	step()
	for (const c of video.clips) if (c !== sel.value) {
		if (id) { c.d.e = { ...c.d.e, [id]: copy(d.e[id]) }; continue }
		if (what === 'pic' && c.d.film) continue
		if (what === 'layout' && d.ly === 'full' && c.d.pic !== 'photo') continue
		Object.assign(c.d, fitted(c.d, Object.fromEntries(KEYS[what].map((k) => [k, copy(d[k])]))))
	}
	say('Now on every clip', { label: 'Undo', go: undo })
}
export const setLen = (len) => { step('len ' + sel.value.id); sel.value.len = len; show(sel.value.id) }
export const setMove = (mo) => { step(); sel.value.mo = mo }
export function shift(n) { const list = video.clips, a = list.indexOf(sel.value), z = a + n; if (z >= 0 && z < list.length) { step(); const [c] = db.video.clips.splice(a, 1); db.video.clips.splice(z, 0, c); show(c.id) } }
/** What a video says and how it looks, to tell whether it was changed. */
const signOf = (film) => JSON.stringify([film.type, film.intro, film.outro, film.cover, film.clips.map((c) => [c.id, c.len, c.mo, { ...c.d, ph: c.d.ph?.length }])])
/** Opens another video in place of this one. `back` returns the last one, and `tell` offers that when it was the person's own. */
export function take(film) {
	stop()
	const old = db.video
	const own = old && !old.sample && old.clips.length && (!old.was || old.was !== signOf(old)) // an idea that was only looked at is not missed
	db.video = { v: 2, ...copy(film), was: signOf(film) }
	Object.assign(history, { past: [], next: [], last: '' })
	Object.assign(ui, { tab: 'pic', adding: false, ask: '', note: '' })
	const back = () => { stop(); db.video = old; Object.assign(history, { past: [], next: [], last: '' }); if (old?.clips.length) show(old.clips[0].id) }
	const tell = () => { if (own) say('This took the place of your last video', { label: 'Bring it back', go: back }) }
	return { back, tell }
}
/** Another clip after the one on screen, in the same look, with other words. */
export function addScene() {
	const list = video.clips, at = Math.max(0, list.indexOf(sel.value))
	if (list.length >= 12) return say('A video can have up to 12 clips.', null, true)
	step()
	const near = (list.filter((c) => !c.d.film && c.role !== 'end').at(-1) ?? list.find((c) => !c.d.film))?.d ?? { bg: brandOf().c[0], tx: ink(brandOf().c[0]), ac: brandOf().c[1], ft: 'serif', nm: true }
	const used = list.map((c) => c.d.h), lines = linesFor(video.about ?? '', 'extra'), id = newId()
	const { bg, tx, ac } = near, swap = { bg: ac, tx: ink(ac), ac: ink(ac) === ink(bg) ? ink(ac) : bg }
	db.video.clips.splice(list[at].role === 'end' ? at : at + 1, 0, { id, role: 'extra', len: 3, long: 0, d: clipDesign({ ...(list[at].d.bg === bg ? swap : { bg, tx, ac }), ft: near.ft, fz: near.fz ?? 100, nm: near.nm, ra: raOf(video.type), h: lines.find((x) => !used.includes(x)) ?? lines[0], pic: 'shape', ly: near.ly === 'stack' ? 'classic' : 'stack' }) })
	show(id)
}
let look = 0
/** Changes asked for in plain words. They reach every clip, except new words, which are for the clip on screen. */
function ask(words) {
	const t = words.toLowerCase(), clips = video.clips, at = sel.value, before = signOf(db.video)
	const speed = /fast|short|quick/.test(t) ? -1 : /slow|long/.test(t) ? 1 : 0
	const every = (o) => clips.forEach((c) => Object.assign(c.d, fitted(c.d, o)))
	if (/(add|another|more|new)( an?| another| one)?( more| new)? (scene|part|clip)/.test(t)) { addScene(); return true }
	step()
	if (speed) clips.forEach((c) => { c.len = Math.max(c.d.film ? 1 : 2, Math.min(10, c.len + speed)) })
	else if (/(new|other|another|different) (colou?r|look)|surprise/.test(t)) recolour(clips, palette(look++ % PALETTES.length))
	else {
		const o = changeFor(words, at.d, clipDesk.branded.value, null)
		if (o && ('h' in o || 'sub' in o)) Object.assign(at.d, o)
		else if (o && 'bg' in o) recolour(clips, [o.bg, o.tx, o.ac])
		else if (o && !('ra' in o)) { const { art, ...rest } = o; void art; every(rest) }
	}
	if (before === signOf(db.video)) { history.past.pop(); return false }
	show(at.id)
	say('Changed', { label: 'Undo', go: undo })
	return true
}
export function drop() {
	if (video.clips.length < 2) return say('Keep at least one clip.', null, true)
	step()
	const at = video.clips.indexOf(sel.value)
	db.video.clips.splice(at, 1)
	show(video.clips[Math.min(at, video.clips.length - 1)].id)
	say('Clip removed', { label: 'Undo', go: undo })
}
let turn = 0
export function write() { const all = linesFor(video.about ?? '', sel.value.role).filter((x) => x !== sel.value.d.h); clipDesk.change({ h: all[turn++ % all.length] }, 'write') }

/** Records the whole video once and gives it as a file. It takes as long as the video lasts, and has no sound. */
export async function download() {
	if (run.saving) return
	const kind = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((k) => window.MediaRecorder?.isTypeSupported(k))
	const canvas = Object.assign(document.createElement('canvas'), { width: size.value[0], height: size.value[1] })
	if (!kind || !canvas.captureStream) return say('This browser cannot make a video file. Please use Chrome, Edge or Safari.', null, true)
	const pen = canvas.getContext('2d')
	run.saving = 'Recording'
	await readyFor(video.clips, canvas.width, canvas.height)
	paint(pen, 0)
	const tape = new MediaRecorder(canvas.captureStream(30), { mimeType: kind, videoBitsPerSecond: 16_000_000 })
	const parts = []
	tape.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
	tape.onstop = () => {
		run.saving = ''
		const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(parts, { type: kind.split(';')[0] })), download: `${brandOf().name} ${video.type}.${kind.includes('mp4') ? 'mp4' : 'webm'}` })
		link.click()
		setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
		say('Your video is downloaded')
	}
	tape.start(1000)
	roll(pen, 0, () => { tape.stop(); show(sel.value.id) })
}
/** Networks take pictures from here for now, so the post is made with the cover. */
export function toPost() {
	const clip = video.clips.find((c) => c.id === video.cover) ?? video.clips[0]
	if (!clip) return
	const c = copy(clip.d), wide = video.type === 'video'
	let ph = c.ph
	if (c.film) { const el = media.get(clip.id); if (!el) return; const canvas = Object.assign(document.createElement('canvas'), { width: wide ? 1280 : 864, height: wide ? 720 : 1080 }); cover(canvas.getContext('2d'), el, canvas.width, canvas.height); ph = canvas.toDataURL('image/jpeg', 0.86) }
	// What was added comes along, inside the shorter picture. The rest finds its own place.
	const e = Object.fromEntries(Object.entries(c.e ?? {}).filter(([id]) => !/^(deco|band|logo)$/.test(id)).map(([id, { x, y, s, r, bb, ...rest }]) => [id, /^[xm]\d/.test(id) ? { ...rest, x, y: y && (wide ? y : y * 0.7), s, r } : rest]))
	const { sc, film, end, ...rest } = c; void sc; void end
	newPost({ ...rest, e, ph, pic: film ? 'photo' : c.pic, al: c.al === 'o' ? (c.ly === 'stack' && !film ? 'm' : 'l') : c.al, ly: film ? 'full' : wide && c.ly === 'band' ? 'side' : c.ly, ov: film ? null : c.ov, ra: wide ? '16:9' : '4:5' }, video.caption)
	go('/post')
	say('The app posts pictures for now, so this uses your cover. Download the video to post it yourself.')
}
