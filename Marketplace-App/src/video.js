// The video editor. One function paints any moment of the video on a canvas: the preview, playing and the downloaded file all use it.
import { computed, reactive } from 'vue'
import { oops, say, settled } from './actions'
import { ideas } from './create'
import { fitted, ink } from './design'
import { inUse } from './clips'
import { desk, setVideo } from './editor'
import { MOVES, holdOf, sec, onReady, paintClip, readyFor } from './film'
import { readPicture, toBlob } from './images'
import { beatOf, hush, lag, readSound, soundOf, start, tapeOf, voiceOf, wake } from './music'
import { go, router } from './router'
import { FRAMES, LEAST, MOST, clipDesign, linesFor, share } from './script'
import { brandOf, copy, db, dropFile, filesKept, initials, keepFile, newId, newPost, readFile } from './store'

const first = () => ({ ...ideas({ ra: '9:16', len: 15, text: 'Plant swap this Saturday. Bring a friend' }, 1)[0], sample: true })
/** The design over a film or picture of the person's own: words on a soft shade. */
const over = (ra, o = {}) => clipDesign({ film: true, pic: 'none', ly: 'classic', bg: '#1A1024', tx: '#FFFFFF', ac: '#FFFFFF', ft: 'serif', ra, nm: true, h: '', ...o, ov: o.h || o.sub ? { k: 'down', c: '#18081E', o: 0.8 } : null })
/** A video from before its clips could be changed one by one. */
function renew(v) {
	const OLD = { top: 'classic', big: 'stack', band: 'band', photo: 'full' }
	const ra = v.type === 'video' ? '16:9' : '9:16'
	for (const c of v.clips) if (!c.d) { const x = c.scene, ph = v.photos?.[x?.ph] ?? ''; c.d = x ? clipDesign({ h: x.h, sub: x.sub, bg: x.bg, tx: x.tx, ac: x.ac, ft: x.ft, fz: v.fz ?? 100, ra, nm: v.logo, end: x.role === 'end', pic: ph ? 'photo' : x.pic, ph, ly: OLD[x.ly] ?? 'classic' }) : over(ra, { h: v.h ?? '', sub: v.sub ?? '', nm: v.logo !== false }); c.role = x?.role ?? ''; delete c.scene }
	for (const k of ['h', 'sub', 'photos', 'logo', 'fz', 'was', 'type']) delete v[k]
	Object.assign(v, { v: 3, ra, music: null })
}
const now = () => { const v = (db.video ??= first()); if (v.v !== 3) { if (v.sample) return Object.assign(v, first()); renew(v) } return v }
export const video = new Proxy({}, { get: (_, k) => now()[k], set: (_, k, x) => { now()[k] = x; return true } })
/** The person's own last video, if there is one. */
export const mine = computed(() => (db.video && !db.video.sample && db.video.clips.length ? now() : null))
export { MOVES, holdOf, sec }
/** Which tools are open: those of the clip, the music or the whole video. `list`: the music to choose from is shown in place of the one there is. */
export const ui = reactive({ tab: 'clip', list: false, go: 0 }) // go: counts how often tools were asked for from outside of them
export const run = reactive({ playing: false, wait: false, at: 0, ready: 0, saving: '' })
export const sel = computed(() => video.clips.find((c) => c.id === video.sel) ?? video.clips[0])
export const lengthOf = (film) => Math.round((film.clips.reduce((sum, c) => sum + c.len, 0) + (film.intro ? 1 : 0) + (film.outro ? 2 : 0)) * 100) / 100
export const sizeOf = (film) => FRAMES[film.ra].slice(1, 3)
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
	video.clips.push({ id, len: len ?? (long ? Math.max(1, Math.min(10, Math.round(long))) : 3), long, pic: thumb(el), role: '', d: over(video.ra) })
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
			const samples = video.sample ? video.clips.map((c) => c.id) : null
			if (!samples && !added) step()
			added = await add(blob)
			// Only now, so the editor always has a clip to show.
			if (samples) { video.sel = added; Object.assign(db.video, { clips: video.clips.filter((c) => !samples.includes(c.id)), sample: false, cover: '', about: '', caption: '' }) }
		} catch (error) { oops(error) }
	}
	if (added) { onBeat(); show(added); say(files.length > 1 ? 'Your clips are added' : 'Your clip is added') }
	return !!added
}
let spare = null // the person's last video, which can still be brought back
let opening, swept = false // files of clips that were removed last time are thrown away once
export const openVideo = () => (opening ??= (async () => {
	if (!swept) { swept = true; const used = new Set([...video.clips, ...(spare?.clips ?? []), ...songs.value, video.music, spare?.music].map((c) => c?.id).concat([...inUse([video, spare])])); for (const id of await filesKept().catch(() => [])) if (!used.has(id)) dropFile(id) }
	for (const c of [...video.clips]) if (c.d.film && !media.has(c.id)) {
		const blob = await readFile(c.id).catch(() => null)
		try { if (!blob) throw 0; media.set(c.id, await open(blob)) } catch { video.clips.splice(video.clips.indexOf(c), 1) }
	}
	if (!video.clips.length) { db.video = null; now()
	}
	for (const c of video.clips) if (c.from) await seek(c)
	run.ready++
})().catch(oops).finally(() => { opening = null }))

/** Turns the film of a clip to where the clip begins, so that this is what is seen while it stands still. */
function seek(c) {
	const el = media.get(c.id)
	if (!el?.play || Math.abs(el.currentTime - (c.from ?? 0)) < 0.02) return
	return new Promise((done) => { const end = () => { clearTimeout(late); run.ready++; done() }, late = setTimeout(end, 1500); el.addEventListener('seeked', end, { once: true }); el.currentTime = c.from ?? 0 })
}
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

let frame = 0, playing = null, tune = null, turnOf = 0, halt = null // halt: what stops a recording that is not finished
function follow(now, into) { // the film of the clip on screen runs, all others wait
	const id = now.clip?.id
	if (playing && playing !== id) media.get(playing)?.pause?.()
	const el = media.get(id)
	if (el?.play && playing !== id) {
		const vol = now.clip.vol ?? 100
		el.muted = !vol
		if (vol) voiceOf(el, vol, into)
		el.currentTime = now.clip.from ?? 0
		el.loop = false
		el.play().catch(() => { el.muted = true; el.play().catch(() => {}) })
	}
	else if (el?.play && (el.ended || el.currentTime > el.duration - 0.05) && now.clip.len > el.duration - (now.clip.from ?? 0) + 0.6) { el.currentTime = now.clip.from ?? 0; el.play().catch(() => {}) } // a clip that is much longer than its film shows it again
	playing = id
}
export function stop() { halt?.(); turnOf++; cancelAnimationFrame(frame); media.get(playing)?.pause?.(); const c = playing && video.clips.find((x) => x.id === playing); if (c) seek(c); tune?.stop(); tune = playing = null; run.playing = false; hush() }
function roll(pen, from, end, sound, into) {
	stop()
	run.playing = true
	if (sound) tune = start(video.music, sound, from, total.value, into)
	const began = performance.now() - from * 1000 + (sound ? (into ? 30 : lag() * 1000) : 0) // the picture waits for the sound
	const step = () => {
		const t = Math.max(from, (performance.now() - began) / 1000)
		if (t >= total.value) { halt = null; run.at = 0; stop(); return end?.() }
		run.at = t
		follow(paint(pen, t), into)
		frame = requestAnimationFrame(step)
	}
	step()
}
/** The sound of the music, once it can be heard. A video whose music is gone still plays. */
async function music() { wake(); if (!video.music) return null; try { return await soundOf(video.music) } catch (error) { oops(error); return null } }
export async function play(pen) {
	if (run.playing) return stop()
	const from = startOf(sel.value.id), mine = ++turnOf
	run.wait = true
	const [sound] = await Promise.all([music(), readyFor(video.clips, pen.canvas.width, pen.canvas.height)]).finally(() => { run.wait = false })
	if (mine !== turnOf) return // the page was left, or something else was shown
	roll(pen, from === (video.intro ? 1 : 0) ? 0 : from, () => show(video.clips[0].id), sound)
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
	settled()
	db.video.sample = false
}
function turnTo(from, to) { if (!from.length) return; const at = video.sel; to.push(copy(db.video)); db.video = from.pop(); history.last = ''; settled(); show(video.clips.some((c) => c.id === at) ? at : video.sel) }
export const undo = () => turnTo(history.past, history.next)
export const redo = () => turnTo(history.next, history.past)
/** Changes something of the whole video. */
export function set(o, name) { step(name); Object.assign(db.video, o); if (o.ra) for (const c of db.video.clips) c.d.ra = o.ra; if ('intro' in o) onBeat(); if (sel.value) show(sel.value.id) }
const SAME = /^(h|sub|bg|tx|ac|fz|pz|bg,tx,ac)$/
/** The desk at which the clip on screen is changed, with the same tools as a post. */
export const clipDesk = desk({
	d: computed(() => sel.value.d), may: () => true,
	change(o, name = '', quiet = false) {
		const d = sel.value.d
		if (!quiet) { const keys = name || Object.keys(o).join(); step(name || SAME.test(keys) ? `${sel.value.id} ${keys}` : ''); stop() }
		Object.assign(d, fitted(d, o))
		return true
	}
})
/** Gives every clip what this one has: its colours, or a piece that was added to it. */
export function spread(id) {
	const { d } = sel.value
	step()
	for (const c of video.clips) if (c !== sel.value) {
		if (id) c.d.e = { ...c.d.e, [id]: copy(d.e[id]) }
		else Object.assign(c.d, fitted(c.d, { bg: d.bg, tx: d.tx, ac: d.ac }))
	}
	say('Now on every clip', { label: 'Undo', go: undo })
}
/** The longest a clip can be: a film has an end. */
export const mostOf = (c) => (c.d.film && c.long ? Math.max(1, Math.floor((c.long - (c.from ?? 0)) * 10) / 10) : 20)
export const setLen = (len) => { step('len ' + sel.value.id); sel.value.len = Math.min(len, mostOf(sel.value)); onBeat(); show(sel.value.id) }
/** Where a film begins. What is cut off at its beginning makes the clip shorter only if there is not enough left. */
export function setFrom(from) { const c = sel.value; step('from ' + c.id); c.from = Math.max(0, Math.min(c.long - 1, from)); if (c.len > mostOf(c)) { c.len = mostOf(c); onBeat() } show(c.id); seek(c) }

/* ---------- cutting to the music ---------- */
const round = (x) => Math.round(x * 1000) / 1000
/** The moment of the video nearest to `t` at which the music has a beat. */
function beatNear(m, t) {
	const B = 60 / m.bpm, at = m.from + t, turns = Math.floor(at / m.long)
	return turns * m.long + m.first + Math.round((at - turns * m.long - m.first) / B) * B - m.from
}
/** Moves the ends of the clips to the nearest beat. The video stays as long as it is, and no clip gets shorter than a second. */
function onBeat() {
	const v = db.video, m = v.music, list = v.clips
	if (!m?.sync || !m.bpm || list.length < 2) return
	const lead = v.intro ? 1 : 0, end = lead + list.reduce((sum, c) => sum + c.len, 0), B = 60 / m.bpm
	let t = lead, was = lead
	for (const [i, c] of list.entries()) {
		if (i === list.length - 1) { c.len = round(end - was); break }
		t += c.len
		const last = end - (list.length - 1 - i)
		let cut = beatNear(m, t)
		while (cut < was + 0.999) cut = beatNear(m, cut + B)
		while (cut > last + 0.001) cut = beatNear(m, cut - B)
		if (cut < was + 0.999) cut = Math.min(last, Math.max(was + 1, t)) // no room for a beat
		c.len = round(cut - was)
		was = cut
	}
}
/** True if every clip begins on a beat. */
export const synced = computed(() => !!video.music?.sync && !!video.music.bpm)
/** Dragging on the timeline: every move begins from how it was when the finger went down. */
export function drag() {
	const lens = video.clips.map((c) => c.len), from = video.music?.from, begins = sel.value.from ?? 0
	history.last = ''
	const back = () => video.clips.forEach((c, i) => { c.len = lens[i] })
	return {
		/** The end of the clip on screen, `by` seconds later. */
		end(by) { const c = sel.value, i = video.clips.indexOf(c); step('drag'); stop(); back(); c.len = round(Math.max(1, Math.min(mostOf(c), lens[i] + by))); onBeat(); run.at = startOf(c.id) },
		/** The beginning of its film. */
		begin(by) { const c = sel.value, i = video.clips.indexOf(c); step('drag'); stop(); back(); const cut = Math.max(-begins, Math.min(lens[i] - 1, by)); c.from = round(begins + cut); c.len = round(lens[i] - cut); onBeat(); if (c.len > mostOf(c)) c.len = mostOf(c); seek(c) },
		/** The music, that many seconds further on. */
		song(by) { step('drag'); stop(); back(); placeMusic(from + by) },
		done() { history.last = '' }
	}
}
/** Lets the music begin at `from`: on a beat, if the clips follow it. */
function placeMusic(from) {
	const m = db.video.music, most = Math.max(0, (m.long || 1) - 1)
	let at = Math.max(0, Math.min(most, from))
	if (m.sync && m.bpm) { const B = 60 / m.bpm; at = m.first + Math.round((at - m.first) / B) * B; if (at < 0) at += B; if (at > most) at -= B }
	m.from = round(Math.max(0, at))
	onBeat()
}
/** Makes the video `long` seconds: every clip gets longer or shorter along with it. */
export function setTotal(long) {
	const list = video.clips, screens = total.value - list.reduce((sum, c) => sum + c.len, 0)
	step('total')
	// What a film is too short for goes to the other clips.
	let left = Math.max(list.length, long - screens), open = [...list]
	for (let full = true; full && open.length;) {
		const lens = share(left, open.map((c) => c.len))
		full = false
		open.forEach((c, i) => { const over = lens[i] > mostOf(c); c.len = over ? mostOf(c) : lens[i]; if (over) { full = true; left -= c.len } })
		if (full) open = open.filter((c) => c.len < mostOf(c))
	}
	onBeat()
	show(sel.value.id)
}
/** The shortest and the longest it can be. */
export const limits = computed(() => [Math.max(LEAST, video.clips.length + (video.intro ? 1 : 0) + (video.outro ? 2 : 0)), Math.min(MOST, Math.floor(video.clips.reduce((sum, c) => sum + mostOf(c), 0) + (video.intro ? 1 : 0) + (video.outro ? 2 : 0)))])
/** How loud the person's own film is. */
export const setVoice = (vol) => { step('voice ' + sel.value.id); sel.value.vol = vol; if (run.playing) show(sel.value.id) }

/* ---------- music ---------- */
/** The person's own songs, kept on this device. */
export const songs = computed(() => db.songs ?? [])
export async function setMusic(m) {
	const film = db.video
	let beat
	try { beat = await beatOf(m) } catch (error) { return oops(error) }
	if (db.video !== film) return
	const { vol = 60, fade = true, sync = true } = video.music ?? {}
	step()
	db.video.music = { id: m.id, name: m.name, vol, fade, sync, ...beat, from: 0 }
	placeMusic(0)
	ui.list = false
	show(sel.value.id)
}
/** Changes the music that is there. How loud it is can be changed while it plays. */
export function tuneMusic(o) { step('music ' + Object.keys(o)); Object.assign(db.video.music, o); if ('vol' in o) return tune?.vol(o.vol); if ('from' in o || o.sync) placeMusic(db.video.music.from); show(sel.value.id) }
export function dropMusic() { step(); db.video.music = null; ui.list = false; stop(); say('Music removed', { label: 'Undo', go: undo }) }
/** Adds a song from the device, and puts it in the video. */
export async function addSong(file) {
	try {
		if (file.size > 30_000_000) throw new Error('Please choose a song smaller than 30 MB.')
		const id = newId(), about = await readSound(file, id), name = file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'My music'
		await keepFile(id, file)
		const song = { id, name, ...about }
		db.songs = [song, ...songs.value]
		await setMusic(song)
	} catch (error) { oops(error) }
}
export function dropSong(id) {
	if (video.music?.id === id) { step(); db.video.music = null }
	db.songs = songs.value.filter((x) => x.id !== id)
	stop()
	dropFile(id)
}
export const setMove = (mo) => { step(); sel.value.mo = mo }
export function shift(n) { const list = video.clips, a = list.indexOf(sel.value), z = a + n; if (z >= 0 && z < list.length) { step(); const [c] = db.video.clips.splice(a, 1); db.video.clips.splice(z, 0, c); onBeat(); show(c.id) } }
/** What a video says and how it looks, to tell whether it was changed. */
const signOf = (film) => JSON.stringify([film.ra, film.music, film.intro, film.outro, film.cover, film.clips.map((c) => [c.id, c.len, c.mo, c.vol, c.from, { ...c.d, ph: c.d.ph?.length }])])
/** Opens another video in place of this one. `back` returns the last one, and `tell` offers that when it was the person's own. */
export function take(film) {
	stop()
	const old = db.video
	const own = old && !old.sample && old.clips.length && (!old.was || old.was !== signOf(old)) // an idea that was only looked at is not missed
	if (own) spare = old
	db.video = { v: 3, ...copy(film), was: signOf(film) }
	Object.assign(history, { past: [], next: [], last: '' })
	Object.assign(ui, { tab: 'clip', list: false })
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
	db.video.clips.splice(list[at].role === 'end' ? at : at + 1, 0, { id, role: 'extra', len: 3, long: 0, d: clipDesign({ ...(list[at].d.bg === bg ? swap : { bg, tx, ac }), ft: near.ft, fz: near.fz ?? 100, nm: near.nm, ra: video.ra, h: lines.find((x) => !used.includes(x)) ?? lines[0], pic: 'shape', ly: near.ly === 'stack' ? 'classic' : 'stack' }) })
	onBeat()
	ui.tab = 'clip'
	show(id)
}
export function drop() {
	if (video.clips.length < 2) return say('Keep at least one clip.', null, true)
	step()
	const at = video.clips.indexOf(sel.value)
	db.video.clips.splice(at, 1)
	onBeat()
	show(video.clips[Math.min(at, video.clips.length - 1)].id)
	say('Clip removed', { label: 'Undo', go: undo })
}
let turn = 0
export function write() { const all = linesFor(video.about ?? '', sel.value.role).filter((x) => x !== sel.value.d.h); clipDesk.change({ h: all[turn++ % all.length] }, 'write') }

const TAPES = { true: ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'], false: ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'] }
/** The finished file. A video that did not change is recorded only once; that takes as long as it lasts. */
async function made() {
	const film = db.video, sign = signOf(film) + JSON.stringify([brandOf().name, brandOf().c, brandOf().logo?.length])
	if (film.made?.sign === sign) { const file = await readFile(film.made.id).catch(() => null); if (file) return { file, ...film.made } }
	const file = await record()
	if (!file) return null
	if (film.made && !db.posts.some((p) => p.video?.id === film.made.id) && db.draft?.video?.id !== film.made.id) dropFile(film.made.id)
	const id = newId()
	await keepFile(id, file)
	film.made = { id, sign }
	film.key ??= newId()
	return { file, id, sign }
}
let taped // what is being recorded, to be seen meanwhile
export const mirror = (pen) => { if (taped) pen.drawImage(taped, 0, 0) }
/** Plays the whole video once into a file, with its sound. Gives nothing if it was stopped. */
async function record() {
	const loud = !!video.music || video.clips.some((c) => c.d.film && c.long && c.vol !== 0)
	const kind = TAPES[loud].find((k) => window.MediaRecorder?.isTypeSupported(k))
	const canvas = Object.assign(document.createElement('canvas'), { width: size.value[0], height: size.value[1] })
	if (!kind || !canvas.captureStream) throw new Error('This browser cannot make a video file. Please use Chrome, Edge or Safari.')
	const pen = canvas.getContext('2d')
	stop()
	Object.assign(run, { saving: 'Recording', at: 0 })
	taped = canvas
	let film, away
	try {
		const [sound] = await Promise.all([music(), readyFor(video.clips, canvas.width, canvas.height)])
		paint(pen, 0)
		film = canvas.captureStream(30)
		const into = loud ? tapeOf() : undefined
		if (into) film.addTrack(into.stream.getAudioTracks()[0])
		// Good for a phone screen, and small enough to send: 90 seconds stay below what the server takes.
		const tape = new MediaRecorder(film, { mimeType: kind, videoBitsPerSecond: 8_000_000, audioBitsPerSecond: 160_000 })
		const parts = []
		tape.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
		const whole = await new Promise((done, fail) => {
			tape.onstop = () => done(true)
			tape.onerror = () => fail(new Error('The video could not be recorded. Please try again.'))
			// A page that is not on screen is not drawn, so the film would stand still.
			away = () => { if (document.hidden) stop() }
			document.addEventListener('visibilitychange', away)
			tape.start(1000)
			roll(pen, 0, () => { run.saving = 'Finishing'; tape.stop(); show(sel.value.id) }, sound, into)
			halt = () => { halt = null; done(false); tape.stop() }
		})
		if (!whole) { say('The video was not finished. Please keep this page open until it is ready.', null, true); return null }
		const { plainMp4 } = await import('./mp4')
		return await plainMp4(new Blob(parts, { type: kind.split(';')[0] }))
	} catch (error) { stop(); throw error } finally { document.removeEventListener('visibilitychange', away); film?.getTracks().forEach((x) => x.stop()); run.saving = ''; taped = null }
}
/** What the button says while a video is made. */
export const waiting = computed(() => (run.saving === 'Finishing' ? 'Finishing…' : `${Math.max(0, Math.ceil(total.value - run.at))} s left`))
export async function download() {
	if (run.saving) return
	try {
		const it = await made()
		if (!it) return
		const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(it.file), download: `${brandOf().name} video.mp4` })
		link.click()
		setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
		say('Your video is downloaded')
	} catch (error) { oops(error) }
}
/** Makes the file and opens the post. Its picture is the cover: a moment of the video itself. */
export async function toPost() {
	if (run.saving) return
	const clip = video.clips.find((c) => c.id === video.cover) ?? video.clips[0]
	if (!clip) return
	const film = db.video, before = router.currentRoute.value.path
	try {
		const it = await made()
		if (!it || db.video !== film || router.currentRoute.value.path !== before) return // something else was opened meanwhile
		const [w, h] = size.value, at = Math.min(startOf(clip.id) + Math.min(holdOf(clip), clip.len - 0.1), total.value - 0.1)
		const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
		await seek(clip)
		paint(canvas.getContext('2d'), at)
		const words = clip.d.h || film.clips.find((c) => c.d.h)?.d.h || ''
		const design = { src: canvas.toDataURL('image/jpeg', 0.86), h: words, sub: clip.d.sub ?? '', ra: film.ra, vid: Math.round(total.value) }
		const file = { id: it.id, film: film.key, long: total.value, ra: film.ra, at: Math.round(at * 1000), media: 0 }
		// Back from changing the video of a post: the caption, the accounts and the day stay.
		if (db.draft?.video?.film === film.key) setVideo(design, db.draft.video.id === file.id ? { ...db.draft.video, at: file.at } : file)
		else { newPost(design, film.caption); db.draft.video = file }
		go('/post')
	} catch (error) { oops(error) }
}
