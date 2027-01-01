// Writes a video from a description: which scenes there are, what each one says, and how long it stays.
// Only what the person wrote is told as a fact; the other lines are ones that are always true, such as "Tell a friend".
import { fromTemplate, ink } from './design'
import { brandOf, newId } from './store'

const LINES = {
	event: { hook: ['Save the date', 'Got plans yet?', 'Here is one for your diary'], more: ['Bring a friend', 'Tell your friends', 'Come and join in'], end: ['See you there', 'Come and join us'] },
	offer: { hook: ['Good news', 'This one is for you', 'Here is a treat'], more: ['Tell a friend', 'Come and see us'], end: ['See you soon', 'Come on in'] },
	hours: { hook: ['Planning a visit?', 'Before you visit'], more: ['Save this for later', 'Tell a friend'], end: ['See you soon', 'Come and see us'] },
	team: { hook: ['Looking for a job?', 'Could this be you?'], more: ['Know someone? Tell them', 'Come and say hello'], end: ['Come and join us', 'We would love to meet you'] },
	any: { hook: ['Have you seen this?', 'Take a look'], more: ['Tell a friend', 'Come and see us'], end: ['See you soon', 'Come and see us'] }
}
export const kindOf = (text) => [[/hiring|join our team|\bjobs?\b|vacanc|apprentice/i, 'team'], [/\bhours\b|\bclosed\b|opening times/i, 'hours'], [/\boff\b|\bfree\b|\bsale\b|offer|discount|\bdeal\b/i, 'offer'], [/event|night|class|workshop|swap|club|show|market|fair|party|concert|day\b|tomorrow|weekend/i, 'event']].find(([is]) => is.test(text))?.[1] ?? 'any'
/** Other lines for a scene, for "Write it for me". */
export const linesFor = (text, role) => { const l = LINES[kindOf(text)]; return role === 'end' ? l.end : role === 'hook' ? l.hook : [...l.more, ...l.hook] }

/** The shapes a video can have: name, width, height, and where it fits. */
export const FRAMES = { '9:16': ['Upright', 720, 1280, 'Reels, Shorts, stories'], '1:1': ['Square', 1080, 1080, 'Feeds'], '16:9': ['Wide', 1280, 720, 'YouTube, websites'] }
/** How long a video can be, in seconds. */
export const LEAST = 5, MOST = 90
/** Shares `total` seconds out in halves of a second, as `sizes` asks. Nothing is shorter than one second. */
export function share(total, sizes) {
	const halves = Math.max(sizes.length * 2, Math.round(total * 2)), sum = sizes.reduce((a, b) => a + b, 0)
	const out = sizes.map((x) => Math.max(2, Math.floor(x / sum * halves)))
	let left = halves - out.reduce((a, b) => a + b, 0)
	const order = sizes.map((x, i) => [i, x / sum * halves - out[i]]).sort((a, b) => b[1] - a[1]).map(([i]) => i)
	for (let k = 0; left > 0; k++, left--) out[order[k % order.length]]++
	while (left < 0) { const i = out.indexOf(Math.max(...out)); out[i]--; left++ }
	return out.map((x) => x / 2)
}
/** Lines for the scenes of a longer video. They are true for every business. */
const REST = ['Save this for later', 'Any questions? Just ask', 'Send this to a friend', 'Follow us for more', 'We would love to see you']
const LAYOUTS = [['classic', 'stack', 'band'], ['band', 'classic', 'stack'], ['stack', 'band', 'classic'], ['classic', 'band', 'stack']]

/** The design of a clip. `o.film`: it lies over a film or picture of the person's own. */
export const clipDesign = (o) => ({ ...fromTemplate('buns'), art: '', tpl: '', sc: true, sub: '', al: 'o', ra: '9:16', ...o, base: [o.bg, o.tx, o.ac] })

/** `many` different films. `o`: ra, len, photos, style, name, text. `at.words(text)` finds the words, `at.colors(i)` and `at.font(i)` the look. */
export function filmsFor(o, many, seed, at) {
	const text = o.text.trim(), { h, sub, pic, when, more } = at.words(text)
	const lines = LINES[kindOf(text)]
	const room = o.len, each = Math.max(3, Math.min(5.5, 2.5 + room / 20)) // the scenes of a longer video stay longer
	return Array.from({ length: many }, (_, i) => {
		const v = i + seed
		const told = text ? [...(when ? [{ role: 'when', h: when, sub: h }] : []), ...more.map((x) => ({ role: 'more', h: x }))] : []
		const title = { role: 'title', h: text ? h : 'New this week' }
		const all = [...(v % 2 ? [{ role: 'hook', h: lines.hook[(v >> 1) % lines.hook.length] }] : []), title, ...told, ...[...lines.more.map((_, k) => lines.more[(k + v) % lines.more.length]), ...REST.filter((x) => !lines.more.includes(x))].map((h) => ({ role: 'extra', h }))]
		const count = Math.min(all.length + 1, Math.max(room < 8 ? 2 : 3, Math.round(room / each)))
		const scenes = all.slice(0, count - 1)
		// What did not get a scene of its own is told under the headline.
		if (text && sub && !scenes.some((x) => x.role === 'when' || (x.role === 'more' && x.h.startsWith(sub)))) title.sub = sub
		scenes.push({ role: 'end', h: lines.end[v % lines.end.length], sub: brandOf().phone || brandOf().name })
		const plan = LAYOUTS[v % 4], lens = share(room, scenes.map(() => 1))
		const clips = scenes.map((x, k) => {
			const photo = o.photos.length && x.role !== 'end' && (o.photos.length > 1 || k % 2 === 0)
			const own = at.words(x.h).pic
			const [bg, tx, ac] = at.colors(v), last = x.role === 'end'
			return { id: newId(), role: x.role, len: lens[k], long: 0, d: clipDesign({ h: x.h, sub: x.sub ?? '', ...(k % 2 ? { bg: ac, tx: ink(ac), ac: ink(ac) === ink(bg) ? ink(ac) : bg } : { bg, tx, ac }), ft: at.font(v), ra: o.ra, nm: o.name, end: last, pic: photo ? 'photo' : own !== 'shape' ? own : x.role === 'title' ? pic : 'shape', ph: photo ? o.photos[(k + v) % o.photos.length] : '', ly: photo ? 'full' : last || o.style === 'minimal' ? 'stack' : plan[k % 3] }) }
		})
		return { v: 3, ra: o.ra, music: null, about: text, caption: at.caption, safe: true, intro: false, outro: false, clips, sel: clips[0].id, cover: clips[scenes.indexOf(title)].id, sample: false }
	})
}
