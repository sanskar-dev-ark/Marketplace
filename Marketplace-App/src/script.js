// Writes a video, reel or story from a description: which scenes there are, what each one says, and how long it stays.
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

const LONG = { reel: 15, story: 10, video: 20 }
const EACH = { reel: 3, story: 3.5, video: 4 }
const LAYOUTS = [['classic', 'stack', 'band'], ['band', 'classic', 'stack'], ['stack', 'band', 'classic'], ['classic', 'band', 'stack']]

/** The design of a clip. `o.film`: it lies over a film or picture of the person's own. */
export const clipDesign = (o) => ({ ...fromTemplate('buns'), art: '', tpl: '', sc: true, sub: '', al: 'o', ra: '9:16', ...o, base: [o.bg, o.tx, o.ac] })
export const raOf = (type) => (type === 'video' ? '16:9' : '9:16')
/** Every second clip has the two colours the other way round. */
export const recolour = (clips, [bg, tx, ac]) => clips.filter((c) => !c.d.film).forEach((c, i) => Object.assign(c.d, i % 2 ? { bg: ac, tx: ink(ac), ac: ink(ac) === ink(bg) ? ink(ac) : bg } : { bg, tx, ac }))

/** `many` different films. `o`: type, len, photos, style, name, text. `at.words(text)` finds the words, `at.colors(i)` and `at.font(i)` the look. */
export function filmsFor(o, many, seed, at) {
	const text = o.text.trim(), { h, sub, pic, when, more } = at.words(text)
	const lines = LINES[kindOf(text)]
	const wide = o.type === 'video'
	const room = (o.len || LONG[o.type]) - (wide ? 3 : 0) // the opening and closing screens of a longer video
	return Array.from({ length: many }, (_, i) => {
		const v = i + seed
		const told = text ? [...(when ? [{ role: 'when', h: when, sub: h }] : []), ...more.map((x) => ({ role: 'more', h: x }))] : []
		const title = { role: 'title', h: text ? h : 'New this week' }
		const all = [...(v % 2 ? [{ role: 'hook', h: lines.hook[(v >> 1) % lines.hook.length] }] : []), title, ...told, ...lines.more.map((_, k) => ({ role: 'extra', h: lines.more[(k + v) % lines.more.length] }))]
		const count = Math.min(all.length + 1, Math.max(3, Math.round(room / EACH[o.type])))
		const scenes = all.slice(0, count - 1)
		// What did not get a scene of its own is told under the headline.
		if (text && sub && !scenes.some((x) => x.role === 'when' || (x.role === 'more' && x.h.startsWith(sub)))) title.sub = sub
		scenes.push({ role: 'end', h: lines.end[v % lines.end.length], sub: brandOf().phone || brandOf().name })
		const plan = LAYOUTS[v % 4]
		const clips = scenes.map((x, k) => {
			const photo = o.photos.length && x.role !== 'end' && (o.photos.length > 1 || k % 2 === 0)
			const own = at.words(x.h).pic
			const [bg, tx, ac] = at.colors(v), last = x.role === 'end'
			return { id: newId(), role: x.role, len: Math.max(2, Math.floor(room / count) + (k < room % count ? 1 : 0)), long: 0, d: clipDesign({ h: x.h, sub: x.sub ?? '', ...(k % 2 ? { bg: ac, tx: ink(ac), ac: ink(ac) === ink(bg) ? ink(ac) : bg } : { bg, tx, ac }), ft: at.font(v), ra: raOf(o.type), nm: o.name, end: last, pic: photo ? 'photo' : o.style === 'minimal' ? 'none' : own !== 'shape' ? own : x.role === 'title' ? pic : 'shape', ph: photo ? o.photos[(k + v) % o.photos.length] : '', ly: photo ? 'full' : last || o.style === 'minimal' ? 'stack' : plan[k % 3] }) }
		})
		return { v: 2, type: o.type, about: text, caption: at.caption, safe: true, intro: wide, outro: wide, clips, sel: clips[0].id, cover: clips[scenes.indexOf(title)].id, sample: false }
	})
}
