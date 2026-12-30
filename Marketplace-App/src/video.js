// The video editor. One function paints any moment of the video on a canvas: the preview, playing and the downloaded file all use it.
import { computed, reactive } from 'vue'
import { oops, say } from './actions'
import { draw, fromTemplate, ink } from './design'
import { readPicture, toBlob, toJpeg } from './images'
import { go } from './router'
import { brandOf, db, dropFile, initials, keepFile, newId, newPost, readFile } from './store'

const first = () => ({ type: 'reel', h: 'Swap day', sub: 'This Saturday', safe: true, intro: true, outro: true, logo: true, clips: [], sel: '', cover: '', sample: true })
export const video = new Proxy({}, { get: (_, k) => (db.video ??= first())[k], set: (_, k, x) => { (db.video ??= first())[k] = x; return true } })
export const run = reactive({ playing: false, at: 0, ready: 0, saving: '' })
export const sel = computed(() => video.clips.find((c) => c.id === video.sel) ?? video.clips[0])
export const total = computed(() => video.clips.reduce((sum, c) => sum + c.len, 0) + (video.intro ? 1 : 0) + (video.outro ? 2 : 0))
export const size = computed(() => (video.type === 'video' ? [1280, 720] : [720, 1280]))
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
const thumb = (el) => { const c = Object.assign(document.createElement('canvas'), { width: 120, height: 160 }); cover(c.getContext('2d'), el, 120, 160); return c.toDataURL('image/jpeg', 0.7) }

async function add(blob, len) {
	const el = await open(blob)
	const id = newId()
	const long = Number.isFinite(el.duration) ? el.duration : 0
	media.set(id, el)
	await keepFile(id, blob)
	video.clips.push({ id, len: len ?? (long ? Math.max(1, Math.min(10, Math.round(long))) : 3), long, pic: thumb(el) })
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
			if (video.sample) { for (const c of video.clips) dropFile(c.id); Object.assign(db.video, { clips: [], sample: false, cover: '' }) }
			added = await add(blob)
		} catch (error) { oops(error) }
	}
	if (added) { video.sel = added; run.at = startOf(added); say(files.length > 1 ? 'Your clips are added' : 'Your clip is added') }
	return !!added
}
let opening
export const openVideo = () => (opening ??= (async () => {
	if (!video.clips.length && video.sample) for (const [key, len] of [['buns', 4], ['mic', 6], ['friends', 5], ['cake', 3]]) {
		const colors = { buns: ['#FFCFDF', '#4A0A2B', '#A5134F'], mic: ['#E3127E', '#FFFFFF', '#FFFFFF'], friends: ['#BDF2D5', '#083D2D', '#0B6B43'], cake: ['#CFC0FF', '#34117A', '#8A0F5C'] }[key]
		await add(await toJpeg(draw({ ...fromTemplate('buns'), art: '', h: '', sub: '', nm: false, ly: 'stack', al: 'm', pic: key, bg: colors[0], tx: colors[1], ac: colors[2] }, brandOf())), len)
	}
	for (const c of [...video.clips]) if (!media.has(c.id)) {
		const blob = await readFile(c.id).catch(() => null)
		try { if (!blob) throw 0; media.set(c.id, await open(blob)) } catch { video.clips.splice(video.clips.indexOf(c), 1) }
	}
	run.ready++
})().catch(oops).finally(() => { opening = null }))

export const startOf = (id) => { let t = video.intro ? 1 : 0; for (const c of video.clips) { if (c.id === id) break; t += c.len } return t }
function find(t) {
	if (video.intro) { if (t < 1) return { part: 'intro', t }; t -= 1 }
	for (const clip of video.clips) { if (t < clip.len) return { clip, t }; t -= clip.len }
	return video.outro ? { part: 'outro', t } : { clip: video.clips.at(-1), t: 0 }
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
function words(pen, text, x, y, width, line) { for (const w of text.split(/\s+/).reduce((rows, w) => { const last = rows.at(-1); if (last && pen.measureText(last + ' ' + w).width <= width) rows[rows.length - 1] = last + ' ' + w; else rows.push(w); return rows }, [])) { pen.fillText(w, x, y); y += line } return y }

/** Paints the moment `t` (seconds). `marks` adds the lines the networks may cover, which are only for the preview. */
export function paint(pen, t, marks = false) {
	const [W, H] = size.value
	const u = Math.min(W, H) / 720
	const brand = brandOf()
	const now = find(t)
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
	pen.fillStyle = '#1A1024'; pen.fillRect(0, 0, W, H)
	const el = media.get(now.clip?.id)
	if (el) cover(pen, el, W, H)
	if (video.h || video.sub) {
		const shade = pen.createLinearGradient(0, 0, 0, H * 0.56)
		shade.addColorStop(0, 'rgba(24,8,30,.88)'); shade.addColorStop(0.54, 'rgba(24,8,30,.62)'); shade.addColorStop(1, 'rgba(24,8,30,0)')
		pen.fillStyle = shade; pen.fillRect(0, 0, W, H)
		pen.fillStyle = '#fff'
		pen.font = `${104 * u}px 'Instrument Serif', Georgia, serif`
		const y = words(pen, video.h, W * 0.07, H * 0.16 + 80 * u, W * 0.78, 108 * u)
		pen.font = `500 ${40 * u}px Geist, Inter, sans-serif`
		words(pen, video.sub, W * 0.07, y - 40 * u, W * 0.78, 50 * u)
	}
	if (video.logo) mark(pen, brand, W * 0.07, H * 0.77 - 90 * u, 90 * u)
	if (marks && video.safe && video.type !== 'video') { pen.strokeStyle = '#fff'; pen.lineWidth = 3; pen.setLineDash([16, 12]); for (const y of [0.13, 0.8]) { pen.beginPath(); pen.moveTo(0, H * y); pen.lineTo(W, H * y); pen.stroke() } pen.setLineDash([]) }
	return now
}

let frame = 0, playing = null
function follow(now) { // the film of the clip on screen runs, all others wait
	const id = now.clip?.id
	if (playing && playing !== id) media.get(playing)?.pause?.()
	const el = media.get(id)
	if (el?.play && playing !== id) { el.currentTime = 0; el.loop = true; el.play().catch(() => {}) }
	playing = id
}
export function stop() { cancelAnimationFrame(frame); media.get(playing)?.pause?.(); playing = null; run.playing = false }
function roll(pen, from, marks, end) {
	stop()
	run.playing = true
	const began = performance.now() - from * 1000
	const step = () => {
		const t = (performance.now() - began) / 1000
		if (t >= total.value) { run.at = 0; stop(); return end?.() }
		run.at = t
		follow(paint(pen, t, marks))
		frame = requestAnimationFrame(step)
	}
	step()
}
export const play = (pen) => (run.playing ? stop() : roll(pen, run.at, true, () => paint(pen, 0, true)))
/** Shows one clip, still. */
export function show(id) { stop(); video.sel = id; run.at = startOf(id) + 0.01 }
export const setLen = (len) => { sel.value.len = len; run.at = startOf(sel.value.id) + 0.01 }
export function shift(n) { const list = video.clips, a = list.indexOf(sel.value), z = a + n; if (z >= 0 && z < list.length) { const [c] = list.splice(a, 1); list.splice(z, 0, c); show(c.id) } }
export function drop() {
	if (video.clips.length < 2) return say('Keep at least one clip.', null, true)
	const at = video.clips.indexOf(sel.value)
	const [clip] = video.clips.splice(at, 1)
	show(video.clips[Math.min(at, video.clips.length - 1)].id)
	const later = setTimeout(() => { dropFile(clip.id); media.delete(clip.id) }, 7200)
	say('Clip removed', { label: 'Undo', go: () => { clearTimeout(later); video.clips.splice(at, 0, clip); show(clip.id) } })
}
let turn = 0
export function write() { const name = brandOf().name; const [h, sub] = [['Come and see', 'Every week at ' + name], ['Save your spot', 'Places go fast'], ['Bring a friend', 'We saved you a seat'], ['See you soon', name]][turn++ % 4]; Object.assign(db.video, { h, sub }) }

/** Records the whole video once and gives it as a file. It takes as long as the video lasts, and has no sound. */
export async function download() {
	if (run.saving) return
	const kind = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((k) => window.MediaRecorder?.isTypeSupported(k))
	const canvas = Object.assign(document.createElement('canvas'), { width: size.value[0], height: size.value[1] })
	if (!kind || !canvas.captureStream) return say('This browser cannot make a video file. Please use Chrome, Edge or Safari.', null, true)
	const pen = canvas.getContext('2d')
	paint(pen, 0)
	const tape = new MediaRecorder(canvas.captureStream(30), { mimeType: kind, videoBitsPerSecond: 6_000_000 })
	const parts = []
	tape.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
	tape.onstop = () => {
		run.saving = ''
		const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(parts, { type: kind.split(';')[0] })), download: `${brandOf().name} ${video.type}.${kind.includes('mp4') ? 'mp4' : 'webm'}` })
		link.click()
		setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
		say('Your video is downloaded')
	}
	run.saving = 'Recording'
	tape.start(1000)
	roll(pen, 0, false, () => tape.stop())
}
/** Networks take pictures from here for now, so the post is made with the cover. */
export function toPost() {
	const id = video.cover || video.clips[0]?.id
	const el = media.get(id)
	if (!el) return
	const [W, H] = video.type === 'video' ? [1280, 720] : [864, 1080]
	const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H })
	cover(canvas.getContext('2d'), el, W, H)
	newPost({ ...fromTemplate('buns'), art: '', tpl: '', h: video.h, sub: video.sub, ft: 'serif', al: 'l', bg: '#1A1024', tx: '#FFFFFF', ac: '#FFFFFF', base: ['#1A1024', '#FFFFFF', '#FFFFFF'], pic: 'photo', ph: canvas.toDataURL('image/jpeg', 0.86), ly: 'full', ra: video.type === 'video' ? '16:9' : '4:5', nm: video.logo })
	go('/post')
	say('The app posts pictures for now, so this uses your cover. Download the video to post it yourself.')
}
