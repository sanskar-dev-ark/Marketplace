// The sound of a video: music, and what is heard on the person's own films. Playing and the downloaded file both use it.
// The ready tracks are played by the few instruments below, so they belong to the app and cost nothing to use.
import { reactive } from 'vue'
import { readFile } from './store'

/* ---------- instruments ---------- */
const RATE = 44100
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
/** Up in `a` seconds, then down to almost nothing at `len`. */
const fall = (a, len) => (t) => (t < a ? t / a : Math.exp(-7.131 * (t - a) / (len - a)))
/** Adds a tone to `out`: a sine of `f` that is as loud as `env` says at every moment. */
function sine(out, f, vol, env) {
	const k = 2 * Math.cos(2 * Math.PI * f / RATE)
	let a = 0, b = Math.sin(2 * Math.PI * f / RATE)
	for (let i = 0; i < out.length; i++) { out[i] += a * vol * env(i / RATE); const c = k * b - a; a = b; b = c }
}
/** A tone whose height changes: `at(t)` is its frequency. */
function bent(out, at, vol, env) { let turn = 0; for (let i = 0; i < out.length; i++) { const t = i / RATE; out[i] += Math.sin(turn) * vol * env(t); turn += 2 * Math.PI * at(t) / RATE } }
const blank = (len) => new Float32Array(Math.ceil(len * RATE))
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1 } // the same sound every time
/** Noise of which only a part is left: `kind` is hp (above f) or bp (around f). */
function hiss(len, kind, f, q) {
	const out = blank(len), roll = dice(11), env = fall(0.001, len), w = 2 * Math.PI * f / RATE, alpha = Math.sin(w) / (2 * q), cos = Math.cos(w), a0 = 1 + alpha
	const [b0, b1, b2] = kind === 'hp' ? [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2] : [alpha, 0, -alpha]
	let x1 = 0, x2 = 0, y1 = 0, y2 = 0
	for (let i = 0; i < out.length; i++) { const x = roll(), y = (b0 * x + b1 * x1 + b2 * x2 + 2 * cos * y1 - (1 - alpha) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] = y * env(i / RATE) }
	return out
}
const sweep = (from, to, time) => (t) => (t < time ? from * (to / from) ** (t / time) : to)
/** One note of each instrument. A note that comes back is not worked out again. */
const NOTES = {
	keys(n, len) { const f = hz(n), long = Math.max(len, 0.5) + 0.9, out = blank(long); for (const [k, v, l] of [[1, 1, 1], [2, 0.32, 0.6], [3, 0.12, 0.35], [4.01, 0.05, 0.2]]) sine(out, f * k, v, fall(0.006, long * l)); return out },
	pluck(n, len) { const f = hz(n), long = len + 0.5, out = blank(long); for (let k = 1; k <= 9 && f * k < 9000; k++) sine(out, f * k, (k % 2 ? 0.9 : 0.6) / k ** 1.25, fall(0.003, long / (1 + (k - 1) * 0.28))); return out },
	string(n, len) { const f = hz(n), long = len + 0.6, out = blank(long); for (let k = 1; k <= 14 && f * k < 9000; k++) for (const d of [0.997, 1.003]) { const slide = sweep(f * k * d * 0.965, f * k * d, 0.05); bent(out, slide, 0.35 * Math.exp(-(((k - 3.5) / 4) ** 2)) / k ** 0.4, fall(0.003, long / (1 + k * 0.06))) } return out },
	flute(n, len) { const f = hz(n), out = blank(len + 0.1), env = (t) => Math.min(1, t / 0.05, Math.max(0, (len + 0.09 - t) / 0.14)); for (const [k, v] of [[1, 1], [2, 0.1], [3, 0.03]]) bent(out, (t) => f * k * (1 + 0.006 * Math.min(1, t * 4) * Math.sin(2 * Math.PI * 5.2 * t)), v, env); return out },
	pad(n, len, side) { const f = hz(n) * (side ? 1.004 : 0.9955), out = blank(len + 0.6), up = Math.min(0.7, len / 3), env = (t) => Math.min(1, t / up, Math.max(0, (len + 0.6 - t) / 0.7)); for (let k = 1; k <= 12 && f * k < 3000; k++) sine(out, f * k, 0.64 / k / (1 + (f * k / 850) ** 2), env); return out },
	bass(n, len, sharp) { const f = hz(n), long = len + 0.12, out = blank(long); for (const [k, v] of sharp ? [[1, 1], [2, 0.5], [3, 0.33], [4, 0.2], [5, 0.12], [6, 0.08]] : [[1, 1.4], [2, 0.12], [3, 0.1]]) sine(out, f * k, v, fall(0.008, long)); return out },
	kick() { const out = blank(0.28); bent(out, sweep(130, 46, 0.09), 1, fall(0.002, 0.28)); return out },
	drum(f) { const out = blank(0.3), skin = hiss(0.03, 'bp', f * 9, 1); bent(out, sweep(f * 1.7, f, 0.05), 1, fall(0.002, 0.3)); skin.forEach((x, i) => { out[i] += x * 0.35 }); return out },
	clap() { const out = blank(0.18); for (const [d, l] of [[0, 0.02], [0.011, 0.02], [0.023, 0.15]]) hiss(l, 'bp', 1500, 0.9).forEach((x, i) => { out[i + Math.round(d * RATE)] += x }); return out },
	snare() { const out = blank(0.16); hiss(0.16, 'hp', 1400, 0.7).forEach((x, i) => { out[i] += x * 0.8 }); sine(out, 185, 0.5, fall(0.002, 0.1)); return out },
	hat: (len) => hiss(len, 'hp', 7800, 0.7),
	shake: () => hiss(0.06, 'bp', 5200, 0.8)
}
/** A band that plays on a tape of `long` seconds. The tape goes round: what sounds over its end is heard at its beginning. */
function band(long) {
	const size = Math.round(long * RATE), dry = [new Float32Array(size), new Float32Array(size)], wet = [new Float32Array(size), new Float32Array(size)], made = new Map()
	const put = (name, args, t, vol, room, pan = 0) => {
		const key = name + args.map((x) => (typeof x === 'number' ? x.toFixed(3) : x))
		if (!made.has(key)) made.set(key, NOTES[name](...args))
		const note = made.get(key), from = Math.round(t * RATE), l = vol * Math.cos((pan + 1) * Math.PI / 4), r = vol * Math.sin((pan + 1) * Math.PI / 4)
		for (let i = 0; i < note.length; i++) { const at = (from + i) % size, x = note[i]; dry[0][at] += x * l; dry[1][at] += x * r; if (room) { wet[0][at] += x * l * room; wet[1][at] += x * r * room } }
	}
	// Every instrument takes: when (seconds), what (a midi note), how long, how loud.
	return {
		dry, wet,
		keys: (t, n, len, vol, pan) => put('keys', [n, len], t, vol, 0.5, pan),
		pluck: (t, n, len, vol, pan) => put('pluck', [n, len], t, vol, 0.4, pan),
		string: (t, n, len, vol, pan) => put('string', [n, len], t, vol, 0.6, pan),
		flute: (t, n, len, vol, pan) => put('flute', [n, len], t, vol, 0.7, pan),
		pad(t, n, len, vol) { put('pad', [n, len, 0], t, vol, 0.5, -0.5); put('pad', [n, len, 1], t, vol, 0.5, 0.5) },
		bass: (t, n, len, vol, type) => put('bass', [n, len, type === 'sawtooth' ? 1 : 0], t, vol, 0),
		kick: (t, vol) => put('kick', [], t, vol, 0),
		drum: (t, f, vol, pan) => put('drum', [f], t, vol, 0.25, pan),
		clap: (t, vol) => put('clap', [], t, vol * 1.6, 0.5),
		snare: (t, vol) => put('snare', [], t, vol, 0.3),
		hat: (t, vol, len = 0.045) => put('hat', [len], t, vol, 0.08, 0.25),
		shake: (t, vol) => put('shake', [], t, vol * 1.6, 0.1, -0.3)
	}
}
/** The sound of a room, added to what is on a tape that goes round. */
async function inRoom([l, r], long) {
	const ac = new OfflineAudioContext(2, Math.round(long * RATE) * 2, RATE), echo = ac.createBuffer(2, RATE * 1.7, RATE), tape = ac.createBuffer(2, l.length, RATE), roll = dice(7)
	for (const c of [0, 1]) { const x = echo.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = roll() * (1 - i / x.length) ** 3.2; tape.copyToChannel(c ? r : l, c) }
	const src = new AudioBufferSourceNode(ac, { buffer: tape, loop: true })
	src.connect(new ConvolverNode(ac, { buffer: echo })).connect(ac.destination)
	src.start()
	const all = await ac.startRendering()
	return [0, 1].map((c) => all.getChannelData(c).subarray(l.length, l.length * 2)) // the second time round, with the end of the first in it
}

/* ---------- the ready tracks ---------- */
/** A tune as text: numbers are steps of the scale from the first note, "-" holds the last one, "." is silence. One sign for each half beat. */
const tune = (text) => { const out = []; text.trim().split(/\s+/).forEach((x, i) => { if (x === '-') { if (out.length) out.at(-1).n++ } else if (x !== '.') out.push({ i, step: +x, n: 1 }) }); return out }
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], MIXO = [0, 2, 4, 5, 7, 9, 10]
const on = (scale, root, step) => root + scale[((step % 7) + 7) % 7] + 12 * Math.floor(step / 7)
/** Every track is eight bars of four beats: `play(b, B, bar)` plays one bar, where B is the length of a beat and `t` its start. */
export const TRACKS = [
	{ id: 'sunny', name: 'Sunny', mood: 'Happy and light', bpm: 112, bars(b, B, bar, t) {
		const root = [60, 55, 57, 53, 60, 55, 53, 55][bar], chord = [[0, 4, 7, 12], [0, 4, 7, 12], [0, 3, 7, 12], [0, 4, 7, 12], [0, 4, 7, 12], [0, 4, 7, 12], [0, 4, 7, 12], [0, 4, 7, 12]][bar]
		for (const x of [0, 1, 1.5, 2.5, 3, 3.5]) chord.forEach((c, i) => b.pluck(t + x * B + i * 0.011, root + c + 12, 0.12, x === 0 || x === 2.5 ? 0.13 : 0.085, -0.25))
		for (const [x, n] of [[0, 0], [1.5, 7], [2, 12], [3, 7]]) b.bass(t + x * B, root - 24 + n, B * 0.8, 0.34)
		b.kick(t, 0.5); b.kick(t + 2 * B, 0.42); b.clap(t + B, 0.16); b.clap(t + 3 * B, 0.16)
		for (let i = 0; i < 8; i++) b.shake(t + i * B / 2, i % 2 ? 0.07 : 0.035)
	}, scale: MAJOR, root: 72, lead: 'flute', loud: 0.11, tune: '4 - 5 4 2 - . . 1 - 2 1 -1 - . . 0 - 2 4 5 - 4 - 3 - 2 - 0 - . . 4 - 5 4 7 - . . 6 - 5 4 1 - . . 0 2 3 5 4 - 3 2 1 - - - . . . .' },
	{ id: 'bright', name: 'Bright', mood: 'Clear and confident', bpm: 104, bars(b, B, bar, t) {
		const [root, chord] = [[50, [0, 7, 12, 16]], [57, [0, 7, 12, 16]], [47, [0, 7, 12, 15]], [55, [0, 7, 12, 16]]][bar % 4]
		;[0, 2, 3, 1, 2, 3, 1, 2].forEach((c, i) => b.pluck(t + i * B / 2, root + chord[c] + 12, 0.1, i % 4 ? 0.13 : 0.18, i % 2 ? 0.35 : -0.35))
		for (const c of chord) b.pad(t, root + c, 4 * B, 0.022)
		for (const x of bar % 2 ? [0, 1.5, 2, 3, 3.5] : [0, 1.5, 2, 3]) b.bass(t + x * B, root - 12 - (root > 54 ? 12 : 0), B * 0.55, 0.34)
		for (const x of [0, 1, 2, 3]) b.kick(t + x * B, 0.4)
		b.clap(t + B, 0.13); b.clap(t + 3 * B, 0.13)
		for (let i = 0; i < 4; i++) b.hat(t + (i + 0.5) * B, 0.07)
	}, scale: MAJOR, root: 74, lead: 'keys', loud: 0.12, tune: '. . . . 2 - 4 - 8 - - 7 4 - . . . . . . 2 - 1 - 0 - - 1 -2 - . . . . . . 2 - 4 - 8 - 9 8 7 - 4 - 5 - 4 - 2 - 1 - 0 - - - . . . .' },
	{ id: 'soft', name: 'Soft', mood: 'Calm and warm', bpm: 74, bars(b, B, bar, t) {
		const [root, chord] = [[53, [0, 7, 11, 16]], [50, [0, 7, 10, 15]], [55, [0, 7, 10, 15]], [48, [0, 7, 10, 16]], [53, [0, 7, 11, 16]], [57, [0, 7, 10, 15]], [46, [0, 7, 11, 16]], [48, [0, 7, 12, 16]]][bar]
		;[0, 1, 2, 3, 2, 1, 2, 3].forEach((c, i) => b.keys(t + i * B / 2, root + chord[c], B, i ? 0.085 : 0.13, -0.2 + c * 0.13))
		for (const c of chord) b.pad(t, root + c, 4 * B, 0.02)
		b.bass(t, root - 12, 3.4 * B, 0.2, 'sine')
	}, scale: MAJOR, root: 77, lead: 'keys', loud: 0.1, tune: '. . . . 4 - 2 - 5 - - - 4 - . . . . 3 - 1 - 3 - 2 - - - . . . . . . . . 4 - 2 - 7 - - - 5 - 4 - 3 - - - 2 - 1 - - - . . . . . .' },
	{ id: 'drive', name: 'Drive', mood: 'Fast and strong', bpm: 124, bars(b, B, bar, t) {
		const [root, chord] = [[57, [0, 3, 7, 12]], [53, [0, 4, 7, 12]], [48, [0, 4, 7, 12]], [55, [0, 4, 7, 12]]][bar % 4]
		for (const x of [0, 1, 2, 3]) { b.kick(t + x * B, 0.55); b.hat(t + (x + 0.5) * B, 0.12, 0.09); for (const y of [0.5, 0.75]) b.bass(t + (x + y) * B, root - 24 + (root < 50 ? 12 : 0), B * 0.2, 0.36, 'sawtooth') }
		b.clap(t + B, 0.2); b.clap(t + 3 * B, 0.2)
		for (const x of [0, 0.75, 1.5, 2.5, 3.25]) chord.forEach((c) => b.pluck(t + x * B, root + c + 12, 0.08, 0.085, x % 1 ? 0.3 : -0.3))
		for (const c of chord) b.pad(t, root + c, 4 * B, 0.018)
		if (bar % 4 === 3) for (let i = 0; i < 4; i++) b.snare(t + (3 + i / 4) * B, 0.05 + i * 0.03)
	}, scale: MINOR, root: 69, lead: 'pluck', loud: 0.15, tune: '7 . 7 . 9 . 7 . 5 . 5 . 4 - . . 4 . 4 . 7 . 6 . 6 - 4 - . . . . 7 . 7 . 9 . 11 . 9 . 7 . 5 - . . 4 . 5 . 7 . 9 . 8 - 6 - 4 - . .' },
	{ id: 'lounge', name: 'Lounge', mood: 'Slow and stylish', bpm: 84, bars(b, B, bar, t) {
		const [root, chord] = [[50, [0, 10, 15, 17]], [55, [0, 10, 16, 21]], [48, [0, 11, 16, 19]], [57, [0, 10, 15, 19]]][bar % 4], late = B * 0.1
		for (const [x, v] of [[0, 0.1], [1.5, 0.07], [2.75, 0.06]]) chord.forEach((c, i) => b.keys(t + x * B + i * 0.014, root + c, x ? B * 0.5 : B * 1.2, v, 0.15))
		for (const [x, n, l] of [[0, 0, 1.3], [1.5, 7, 0.4], [2.5, 12, 0.5], [3.5, 7, 0.4]]) b.bass(t + x * B, root - 12 + n - (root > 54 ? 12 : 0), B * l, 0.32)
		b.kick(t, 0.42); b.kick(t + 2.5 * B, 0.3); b.snare(t + B, 0.09); b.snare(t + 3 * B, 0.09)
		for (let i = 0; i < 8; i++) b.hat(t + i * B / 2 + (i % 2 ? late : 0), i % 2 ? 0.035 : 0.06)
	}, scale: MAJOR, root: 72, lead: 'keys', loud: 0.09, tune: '. . 5 - 4 2 1 - . . 1 2 4 - 3 - 2 - - - . . . . . . 4 2 0 - . . . . 5 - 7 5 4 - . . 3 4 5 - 3 - 4 - - - 2 - . . . . . . . . . .' },
	{ id: 'festive', name: 'Festive', mood: 'Dhol and strings', bpm: 100, bars(b, B, bar, t) {
		const S = B / 4
		;[[0, 74, 0.5], [3, 150, 0.24], [4, 150, 0.26], [6, 74, 0.4], [7, 150, 0.18], [8, 74, 0.46], [10, 150, 0.24], [11, 150, 0.18], [12, 150, 0.3], [14, 74, 0.34], [15, 150, 0.2]].forEach(([i, f, v]) => b.drum(t + i * S, f, v, f > 100 ? 0.25 : -0.15))
		for (let i = 0; i < 8; i++) b.shake(t + i * B / 2, i % 2 ? 0.08 : 0.04)
		b.clap(t + B, 0.12); b.clap(t + 3 * B, 0.12)
		for (const n of [38, 45, 50]) b.pad(t, n + 12, 4 * B, 0.022)
		b.bass(t, [38, 38, 43, 38, 38, 36, 43, 38][bar], 1.6 * B, 0.3); b.bass(t + 2 * B, [38, 45, 43, 38, 38, 36, 43, 38][bar], 1.6 * B, 0.26)
	}, scale: MIXO, root: 62, lead: 'string', loud: 0.3, tune: '0 - 2 4 4 - 5 4 6 5 4 - 2 - . . 3 - 5 4 3 2 1 - 2 1 0 - - - . . 7 - 7 6 5 - 4 - 6 5 4 5 6 - . . 5 4 3 2 1 2 3 1 0 - - - . . . .' }
]
const trackOf = (id) => TRACKS.find((t) => t.id === id)
/** Plays a track once, as a sound that can go round and round. */
async function perform(track) {
	const B = 60 / track.bpm, long = B * 32, b = band(long)
	for (let bar = 0; bar < 8; bar++) { track.bars(b, B, bar, bar * 4 * B); await new Promise((done) => setTimeout(done)) } // the page can go on in between
	for (const { i, step, n } of tune(track.tune)) b[track.lead](i * B / 2, on(track.scale, track.root, step), n * B / 2, track.loud, 0.1)
	const room = await inRoom(b.wet, long), out = new AudioBuffer({ numberOfChannels: 2, length: b.dry[0].length, sampleRate: RATE })
	let sum = 0
	const all = b.dry.map((x, c) => { for (let i = 0; i < x.length; i++) { x[i] += room[c][i] * 0.32; sum += x[i] * x[i] } return x })
	const gain = 0.16 / Math.sqrt(sum / all[0].length / 2) // all tracks are about as loud as each other
	all.forEach((x, c) => { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * gain); out.copyToChannel(x, c) })
	return out
}

/* ---------- playing ---------- */
/** What is heard by itself, while choosing. */
export const heard = reactive({ id: '', busy: '' })
let ac, main
/** The page's sound. It can only start from a press, so it is made then. */
export function wake() {
	if (!ac) { ac = new AudioContext(); main = new GainNode(ac); main.connect(ac.destination) }
	if (ac.state !== 'running') ac.resume().catch(() => {})
	return ac
}
const sounds = new Map() // music id → its sound, or the promise of it
/** The sound of a ready track, or of a file of the person's own, which is kept on this device. */
export function soundOf(m) {
	if (!sounds.has(m.id)) {
		const job = trackOf(m.id) ? perform(trackOf(m.id)) : readFile(m.id).then((blob) => { if (!blob) throw new Error(`“${m.name}” is no longer on this device. Please choose the music again.`); return blob.arrayBuffer() }).then((data) => wake().decodeAudioData(data))
		sounds.set(m.id, job)
		job.catch(() => sounds.delete(m.id))
	}
	return sounds.get(m.id)
}
/** Reads a file, to see that it can be played, and gives how long it is and its beat. */
export async function readSound(blob, id) {
	let sound
	try { sound = await wake().decodeAudioData(await blob.arrayBuffer()) } catch { throw new Error('This file could not be played. MP3, M4A and WAV files work best.') }
	sounds.set(id, Promise.resolve(sound))
	return { long: sound.duration, ...findBeat(sound) }
}
/** How much later than asked a sound comes out of the loudspeakers, in seconds. With wireless ones that can be a lot. */
export const lag = () => Math.min(0.4, ac?.outputLatency || ac?.baseLatency || 0)
const loud = (vol) => (vol / 100) ** 1.6 // half on the slider sounds like half
/** Starts the music of a video at its moment `at`. `into` is where it goes: the loudspeakers, or the file. Gives what stops it and what makes it louder. */
export function start(m, sound, at, total, into = main) {
	const src = new AudioBufferSourceNode(ac, { buffer: sound, loop: true }), vol = new GainNode(ac, { gain: loud(m.vol) }), fade = new GainNode(ac, { gain: 1 }), t = ac.currentTime, left = total - at
	if (m.fade && left > 0) { const long = Math.min(2, total / 4), from = Math.max(0, left - long); fade.gain.setValueAtTime(Math.min(1, left / long), t); fade.gain.setValueAtTime(Math.min(1, left / long), t + from); fade.gain.linearRampToValueAtTime(0, t + left) }
	src.connect(vol).connect(fade).connect(into)
	src.start(t, ((m.from ?? 0) + at) % sound.duration)
	return { stop() { try { src.stop() } catch { /* it had ended */ } fade.disconnect() }, vol(v) { vol.gain.setTargetAtTime(loud(v), ac.currentTime, 0.03) } }
}
let alone = null, later
export function hush() { clearTimeout(later); alone?.stop(); alone = null; heard.id = heard.busy = '' }
/** Plays one track by itself, or stops it. */
export async function hear(m) {
	const same = heard.id === m.id
	hush()
	if (same) return
	wake()
	heard.busy = m.id
	try { const sound = await soundOf(m); if (heard.busy !== m.id) return; heard.id = m.id; alone = start({ vol: 80, ...m, fade: false }, sound, 0, 1e6) } finally { if (heard.busy === m.id) heard.busy = '' }
}
/** Plays a little of a track from where it starts, after that was changed. */
export function taste(m) { clearTimeout(later); hush(); later = setTimeout(async () => { await hear(m); later = setTimeout(hush, 4000) }, 250) }
/** How loud a sound is along the way, as `n` numbers from 0 to 1. */
const heights = new WeakMap()
export function heightsOf(sound, n = 600) {
	if (!heights.has(sound)) {
		const x = sound.getChannelData(0), size = x.length / n, out = Array.from({ length: n }, (_, i) => { let top = 0; for (let k = Math.floor(i * size); k < (i + 1) * size; k += 16) top = Math.max(top, Math.abs(x[k])); return top }), most = Math.max(...out) || 1
		heights.set(sound, out.map((h) => h / most))
	}
	return heights.get(sound)
}
/** The beat of a song: how many a minute, when the first one is, and how long the song is. `bpm` is 0 if there is no clear beat. */
export function findBeat(sound) {
	const hop = 441, rate = sound.sampleRate / hop, x = sound.getChannelData(0), n = Math.min(Math.floor(x.length / hop), Math.floor(rate * 150))
	// How much louder every hundredth of a second is than the one before, for the low notes and for all of them.
	const on = new Float32Array(n)
	let low = 0, was = 0, wasLow = 0
	for (let i = 0; i < n; i++) {
		let all = 0, deep = 0
		for (let k = i * hop; k < (i + 1) * hop; k++) { low += 0.02 * (x[k] - low); all += x[k] * x[k]; deep += low * low }
		all = Math.log(1 + 300 * Math.sqrt(all / hop)); deep = Math.log(1 + 300 * Math.sqrt(deep / hop))
		if (i) on[i] = Math.max(0, all - was) + 1.5 * Math.max(0, deep - wasLow)
		was = all; wasLow = deep
	}
	const mean = on.reduce((a, b) => a + b, 0) / n
	if (!(mean > 0.004) || n < rate * 4) return { bpm: 0, first: 0 }
	/** Lays the song in rows of one beat: the best beat has its hits under each other. */
	const rows = (bpm) => { const size = rate * 60 / bpm, bins = new Float32Array(24), many = new Float32Array(24); for (let i = 0; i < n; i++) { const k = Math.floor((i / size % 1) * 24); bins[k] += on[i]; many[k]++ } let top = 0, at = 0; for (let k = 0; k < 24; k++) { const v = (bins[k] + bins[(k + 1) % 24]) / (many[k] + many[(k + 1) % 24] || 1); if (v > top) { top = v; at = k } } return [top / mean, (at + 1) / 24 * 60 / bpm] }
	let best = [0, 0, 0]
	for (let bpm = 70; bpm < 172; bpm += 0.1) { const [v, at] = rows(bpm), score = v * Math.exp(-0.5 * (Math.log2(bpm / 112) / 0.9) ** 2); if (score > best[0]) best = [score, bpm, at, v] }
	const middle = best[1]
	for (let bpm = middle - 0.1; bpm <= middle + 0.1; bpm += 0.01) { const [v, at] = rows(bpm); if (v > best[3]) best = [best[0], bpm, at, v] }
	if (best[3] < 1.7) return { bpm: 0, first: 0 }
	// Exactly when it is: the middle of the hits around it.
	const B = 60 / best[1]
	let sum = 0, off = 0
	for (let i = 0; i < n; i++) { const d = ((i + 0.5) / rate - best[2]) / B, near = (d - Math.round(d)) * B; if (Math.abs(near) < 0.045) { sum += on[i]; off += on[i] * near } }
	return { bpm: Math.round(best[1] * 100) / 100, first: Math.round(((best[2] + off / (sum || 1)) % B + B) % B * 1000) / 1000 }
}
/** The beat of a track, or of a file: that one is listened to. */
export async function beatOf(m) {
	const t = trackOf(m.id)
	if (t) return { bpm: t.bpm, first: 0, long: 32 * 60 / t.bpm }
	if (m.bpm !== undefined && m.long) return { bpm: m.bpm, first: m.first, long: m.long }
	const sound = await soundOf(m)
	return { ...findBeat(sound), long: sound.duration }
}
/** A way into the downloaded file, beside the pictures. */
export const tapeOf = () => wake().createMediaStreamDestination()
/** What is heard on a film. Once it goes through here, it no longer goes to the loudspeakers by itself. */
const films = new WeakMap()
export function voiceOf(el, vol, into = main) {
	if (!films.has(el)) { const src = wake().createMediaElementSource(el), gain = new GainNode(ac); src.connect(gain); films.set(el, gain) }
	const gain = films.get(el)
	gain.disconnect()
	gain.gain.value = loud(vol)
	gain.connect(into)
}
