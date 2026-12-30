// "Create": turns a description and a few choices into designs. The designs are drawn here from the words, colours and photos given.
import { computed, reactive, watch } from 'vue'
import { oops, say } from './actions'
import { designOf, library } from './admin'
import { brandColors, fromTemplate, ink, template } from './design'
import { readPicture } from './images'
import { shelf, useTemplate } from './library'
import { go } from './router'
import { filmsFor } from './script'
import { countAi, room } from './plans'
import { brandOf, copy, newPost } from './store'

export const SIZES = [['auto', 'Auto', 1080, 1080, []], ['1:1', 'Square', 1080, 1080, ['ig', 'fb', 'li']], ['4:5', 'Portrait', 1080, 1350, ['ig', 'fb']], ['3:4', 'Tall', 1080, 1440, ['ig']], ['9:16', 'Story, reel', 1080, 1920, ['ig', 'fb']], ['16:9', 'Wide', 1920, 1080, ['li', 'fb']], ['1.91:1', 'Link post', 1200, 628, ['li', 'fb']], ['4:3', 'Google', 1200, 900, ['g']]]
export const STYLES = { auto: 'Any style', elegant: 'Elegant', bold: 'Bold', playful: 'Playful', minimal: 'Minimal' }
export const PALETTES = [['Plum', '#4A0D2B', '#FFFFFF', '#FF9EC0'], ['Pink', '#FFCFDF', '#4A0A2B', '#A5134F'], ['Forest', '#0B3B2B', '#FFFFFF', '#A6F2CF'], ['Lilac', '#CFC0FF', '#34117A', '#8A0F5C'], ['Brand'], ['Teal', '#0B7F78', '#FFFFFF', '#D5FFF5'], ['Violet', '#5A1FD1', '#FFFFFF', '#E5D8FF'], ['Red', '#C81E2F', '#FFFFFF', '#FFE3E6'], ['Mint', '#BDF2D5', '#083D2D', '#0B6B43'], ['Rose', '#F6D5D3', '#4A1525', '#A81D3A'], ['Grey', '#E3E5EA', '#101114', '#A5134F'], ['Black', '#101114', '#FFFFFF', '#2BEA8F']]
export const IDEAS = [['New event', 'An open mic night this Friday from 7, with a big headline'], ['Special offer', 'Bring a friend for free all week'], ['Holiday hours', 'Our New Year opening hours, easy to read'], ['We are hiring', 'We are hiring. Join our team']]
export const FILM_IDEAS = [['New event', 'Open mic night this Friday from 7. Bring a song or a poem. Everyone is welcome'], ['Special offer', 'Bring a friend for free all week. Come to any class'], ['Behind the scenes', 'Behind the scenes. See how we get ready'], ['We are hiring', 'We are hiring. Join our team. Send us a message']]
/** What each kind of post is called: one, and more. */
export const KIND = { pic: ['design', 'designs'], video: ['video', 'videos'], reel: ['reel', 'reels'], story: ['story', 'stories'] }
export const LENGTHS = [[0, 'Auto'], [10, '10 s'], [15, '15 s'], [30, '30 s']]
export const GROUPS = [['all', 'All'], ['new', 'Events'], ['offer', 'Offers'], ['hours', 'Hours'], ['team', 'Community']]
const FONT = { elegant: 'serif', bold: 'bold', playful: 'hand', minimal: 'modern' }

/** The headline, second line and picture that a description asks for. */
export function wordsOf(text) {
	let t = text.trim().replace(/\s+/g, ' ')
	const low = t.toLowerCase()
	const pic = [[/plant|garden|flower|swap/, 'buns'], [/friend|together|people/, 'friends'], [/open mic|sing|karaoke/, 'mic'], [/music|song|band|concert|coffee|tea\b/, 'cup'], [/pottery|clay|craft|\bpots?\b/, 'cake']].find(([r]) => r.test(low))?.[1] ?? 'shape'
	const quoted = /["“”]([^"“”]{2,40})["“”]/.exec(t)?.[1]
	// Words about how it should look are not words to put on it.
	t = t.replace(/,?\s*(with a big headline|bright and simple|easy to read|simple and bright|in (our|my) (brand )?colou?rs)/gi, '')
	const when = /\b(?:(?:this|next|every|on)\s+)?(?:(?:mon|tues|wednes|thurs|fri|satur|sun)days?|tomorrow|today|tonight|weekends?|weekdays)\b(?:\s*(?:from|at|,)?\s*\d{1,2}(?:[:.]\d{2})?(?:\s*(?:am|pm))?(?:\s*(?:to|-|until)\s*\d{1,2}(?:[:.]\d{2})?(?:\s*(?:am|pm))?)?)?|\ball week(?:end)?\b|\b\d{1,2}\s*% off\b|\b(?:from|at) \d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)\b/i.exec(t)
	const time = when?.[0].replace(/^on\s+/i, '') ?? ''
	const parts = (when ? t.replace(when[0], ',') : t).replace(/^(please\s+)?(make|create|design|write)\s+(me\s+)?(a\s+)?(post|design|picture|video|reel|story)?\s*(about|for|saying)?\s*/i, '').split(/[.,;:!?\n]+/).map((x) => x.trim().replace(/^(and|with|for|our|my|the|an?|of|in|on|at)\s+/i, '').replace(/\s+(for|on|at|in|from|this|the|a|and|with)$/i, '').trim()).filter(Boolean)
	let h = quoted ?? parts[0] ?? 'New this week'
	let rest = quoted ? '' : parts[1] ?? ''
	let more = quoted ? parts.filter((x) => !x.includes(quoted)) : parts.slice(1)
	if (h.length > 28) { const words = h.split(' '); let n = words.length; while (n > 1 && words.slice(0, n).join(' ').length > 26) n--; while (n > 1 && /^(and|with|for|our|my|the|an?|of|to|in|on|at|is|are)$/i.test(words[n - 1])) n--; rest = words.slice(n).join(' '); more = [rest, ...more]; h = words.slice(0, n).join(' ') }
	const up = (x) => x.charAt(0).toUpperCase() + x.slice(1)
	return { h: up(h), sub: up((time || rest).slice(0, 34)), pic, when: up(time), more: more.filter(Boolean).map((x) => up(x.length > 48 ? x.slice(0, 48).replace(/\s+\S*$/, '') : x)) }
}

export const s = reactive({ text: '', type: 'pic', len: 0, size: 'auto', cw: '1080', ch: '1080', style: 'auto', color: -1, own: ['#0B7F78', '#FFFFFF', '#D5FFF5'], many: 4, photos: [], name: true, open: '', busy: false, made: null, seed: 0, error: '', listening: false, group: 'all', picked: [] })
export const palette = (i) => { if (PALETTES[i]?.[0] !== 'Brand') return PALETTES[i]?.slice(1) ?? s.own; const { bg, tx, ac } = brandColors(brandOf()); return [bg, tx, ac] }
const px = (x) => Math.max(200, Math.min(4000, parseInt(x) || 1080))
export const dims = computed(() => { if (s.type !== 'pic') return s.type === 'video' ? [1280, 720] : [720, 1280]; const z = SIZES.find((x) => x[0] === s.size); return z ? [z[2], z[3]] : [px(s.cw), px(s.ch)] })
export const labels = computed(() => ({
	size: s.size === 'auto' ? 'Auto size' : s.size === 'own' ? dims.value.join(' × ') : `${SIZES.find((x) => x[0] === s.size)[1]} ${s.size}`, style: STYLES[s.style],
	color: s.color === -1 ? 'Any colours' : PALETTES[s.color]?.[0] ?? 'Your colours', many: `${s.many} ${KIND[s.type][+(s.many > 1)]}`, len: s.len ? `${s.len} seconds` : 'Any length'
}))

/** Several different designs for a description. `o` holds the choices: photos, colours, style. */
export function designsFor(text, many, seed = 0, o = { photos: [], color: -1, style: 'auto', name: true }) {
	const { h, sub, pic } = wordsOf(text)
	const [w, hh] = o === s ? dims.value : [1080, 1080]
	return Array.from({ length: many }, (_, i) => {
		const j = i + seed
		const photo = o.photos.length ? o.photos[j % o.photos.length] : ''
		const [bg, tx, ac] = o.color === -1 ? palette([0, 1, 2, 3, 5, 6, 8, 9][(j + seed) % 8]) : palette(o.color)
		// With one palette, every second design swaps the background and the accent.
		const swap = o.color !== -1 && j % 2
		const ly = (photo ? ['full', 'classic', 'band', 'side'] : ['classic', 'stack', 'band', 'side'])[j % 4]
		const colors = swap ? [tx, bg, bg] : [bg, tx, ac]
		return { ...fromTemplate('buns'), art: '', tpl: '', base: colors, h: text.trim() ? h : 'New this week', sub: text.trim() ? sub : '', bg: colors[0], tx: colors[1], ac: colors[2], ft: FONT[o.style] ?? ['serif', 'bold', 'modern', 'hand'][j % 4], al: ly === 'stack' ? 'm' : 'l', pic: photo ? 'photo' : o.style === 'minimal' ? 'none' : pic, ph: photo, ly, ra: `${w}:${hh}`, nm: o.name }
	})
}
/** Several different videos, reels or stories for a description. */
export const ideas = (o, many, seed = 0) => filmsFor({ len: 0, photos: [], style: 'auto', color: -1, name: true, ...o }, many, seed, { words: wordsOf, caption: o.text.trim() ? captionFor(o.text) : '', font: (i) => FONT[o.style] ?? ['serif', 'bold', 'modern', 'hand'][i % 4], colors: (i) => { const mix = (o.color ?? -1) === -1; const [bg, tx, ac] = palette(mix ? [0, 5, 2, 3, 6, 8, 7, 9][i % 8] : o.color); return !mix && i % 2 ? [ac, ink(ac), bg] : [bg, tx, ac] } })
export async function make(more = false) {
	if (!s.text.trim() && !s.photos.length) { s.error = `Describe your ${s.type === 'pic' ? 'post' : KIND[s.type][0]} or add a photo first`; s.open = ''; return }
	if (s.busy || !(await room('ai'))) return
	countAi()
	Object.assign(s, { busy: true, made: null, open: '', error: '', seed: more ? s.seed + 1 : 0 })
	const type = s.type
	const made = type === 'pic' ? designsFor(s.text, s.many, s.seed, s) : ideas(s, s.many, s.seed)
	setTimeout(() => { s.busy = false; if (s.type === type) s.made = made; else kept[type] = made }, 700)
}
// Each kind of post keeps what was made for it.
const kept = {}
watch(() => s.type, (now, old) => { kept[old] = s.made; Object.assign(s, { made: kept[now] ?? null, error: '', open: '' }) }, { flush: 'sync' })
export async function addPhotos(event) {
	const files = [...event.target.files]
	event.target.value = ''
	for (const file of files.slice(0, 4)) try { addPhoto(await readPicture(file)) } catch (error) { oops(error) }
}
export const addPhoto = (src) => { s.photos = [...s.photos.filter((x) => x !== src), src].slice(-4); s.open = ''; s.error = '' }

const captionFor = (text) => { const t = text.trim(); return `${t.charAt(0).toUpperCase()}${t.slice(1)}${/[.!?]$/.test(t) ? '' : '.'}\n\n#${brandOf().name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')}`.slice(0, 500) }
export function open(design) {
	newPost(design, s.text.trim() ? captionFor(s.text) : '')
	go('/post')
}
/** The admin's published templates first, then the ones that are built into the app. */
const stock = computed(() => [...shelf.items, ...library.value])
export const shown = computed(() => stock.value.filter((t) => s.group === 'all' || t.group === s.group || t.type === s.group))
/** The usual kinds, and the admin's own ones that are none of them. */
export const groups = computed(() => [...GROUPS, ...[...new Set(shelf.items.filter((t) => !t.group && t.type).map((t) => t.type))].slice(0, 12).map((x) => [x, x])])
export const pick = (key) => { s.picked = s.picked.includes(key) ? s.picked.filter((k) => k !== key) : [...s.picked, key].slice(-3) }
/** One template as it is, or two or three as one: the first one's words, the second one's colours, and the last one's picture. */
export async function usePicked() {
	const chosen = stock.value.filter((t) => s.picked.includes(t.id)).sort((a, b) => s.picked.indexOf(a.id) - s.picked.indexOf(b.id))
	if (!chosen.length) return
	let all
	try { all = await Promise.all(chosen.map((t) => (t.d?.kit ? useTemplate(t) : copy(designOf(t))))) } catch (error) { return oops(error) }
	s.picked = []
	if (all.length > 1) { const { bg, tx, ac } = all[1]; const { can, kit, ...one } = all[0]; void can; void kit; if (one.tpl === 'kit') one.tpl = ''; all[0] = { ...one, art: '', ft: one.ft || template(one.tpl)?.ft || 'serif', bg, tx, ac, al: 'l', pic: all.toReversed().map((x) => x.pic).find((x) => x !== 'shape') ?? 'shape', ly: all.length > 2 ? 'band' : 'classic' } }
	newPost(all[0])
	go('/post')
}

let ear
export function listen() {
	if (s.listening) return ear.stop()
	const Ear = window.SpeechRecognition ?? window.webkitSpeechRecognition
	if (!Ear || !window.isSecureContext) return say('Speaking works once the app runs on a secure (https) address. Please type for now.', null, true)
	ear = Object.assign(new Ear(), { lang: navigator.language, interimResults: true })
	const before = s.text ? s.text.trim() + ' ' : ''
	ear.onresult = (e) => { s.text = before + [...e.results].map((r) => r[0].transcript).join('') }
	ear.onend = () => { s.listening = false }
	ear.onerror = (e) => { if (e.error !== 'aborted') say(e.error === 'not-allowed' ? 'Please allow the microphone for this page.' : 'Nothing was heard. Please try again.', null, true) }
	ear.start()
	s.listening = true
}
