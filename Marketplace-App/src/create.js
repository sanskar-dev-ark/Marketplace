// "Create": turns a description and a few choices into designs. The designs are drawn here from the words, colours and photos given.
import { computed, reactive, watch } from 'vue'
import { oops, say } from './actions'
import { designOf, library } from './admin'
import { brandColors, fromTemplate, ink } from './design'
import { readPicture } from './images'
import { shelf, useTemplate } from './library'
import { go } from './router'
import { FRAMES, filmsFor } from './script'
import { countAi, room } from './plans'
import { brandOf, copy, newPost } from './store'

export const SIZES = [['auto', 'Auto', 1080, 1080, []], ['1:1', 'Square', 1080, 1080, ['ig', 'fb', 'li']], ['4:5', 'Portrait', 1080, 1350, ['ig', 'fb']], ['3:4', 'Tall', 1080, 1440, ['ig']], ['9:16', 'Story, reel', 1080, 1920, ['ig', 'fb']], ['16:9', 'Wide', 1920, 1080, ['li', 'fb']], ['1.91:1', 'Link post', 1200, 628, ['li', 'fb']], ['4:3', 'Google', 1200, 900, ['g']]]
export const PALETTES = [['Plum', '#4A0D2B', '#FFFFFF', '#FF9EC0'], ['Pink', '#FFCFDF', '#4A0A2B', '#A5134F'], ['Forest', '#0B3B2B', '#FFFFFF', '#A6F2CF'], ['Lilac', '#CFC0FF', '#34117A', '#8A0F5C'], ['Brand'], ['Teal', '#0B7F78', '#FFFFFF', '#D5FFF5'], ['Violet', '#5A1FD1', '#FFFFFF', '#E5D8FF'], ['Red', '#C81E2F', '#FFFFFF', '#FFE3E6'], ['Mint', '#BDF2D5', '#083D2D', '#0B6B43'], ['Rose', '#F6D5D3', '#4A1525', '#A81D3A'], ['Grey', '#E3E5EA', '#101114', '#A5134F'], ['Black', '#101114', '#FFFFFF', '#2BEA8F']]
export const IDEAS = [['New event', 'An open mic night this Friday from 7, with a big headline'], ['Special offer', 'Bring a friend for free all week'], ['Holiday hours', 'Our New Year opening hours, easy to read'], ['We are hiring', 'We are hiring. Join our team']]
export const FILM_IDEAS = [['New event', 'Open mic night this Friday from 7. Bring a song or a poem. Everyone is welcome'], ['Special offer', 'Bring a friend for free all week. Come to any class'], ['Behind the scenes', 'Behind the scenes. See how we get ready'], ['We are hiring', 'We are hiring. Join our team. Send us a message']]
/** What each kind of post is called: one, and more. */
export const KIND = { pic: ['design', 'designs'], video: ['video', 'videos'] }
export const LENGTHS = [[10, '10 s'], [15, '15 s'], [30, '30 s'], [60, '60 s']]
export const GROUPS = [['all', 'All'], ['new', 'Events'], ['offer', 'Offers'], ['hours', 'Hours'], ['team', 'Community']]
/** How many designs are made at a time. */
export const MANY = 4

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

export const s = reactive({ text: '', type: 'pic', len: 15, ra: '9:16', size: 'auto', cw: '1080', ch: '1080', photos: [], name: true, open: '', busy: false, made: null, seed: 0, error: '', listening: false, group: 'all', all: false, taking: '' })
export const palette = (i) => { if (PALETTES[i][0] !== 'Brand') return PALETTES[i].slice(1); const { bg, tx, ac } = brandColors(brandOf()); return [bg, tx, ac] }
/** The brand's own colours in four ways: on the main one, the accent, the dark one, and white. Each is [back, words, accent]. */
export const looks = () => {
	const [main, accent, dark] = brandOf().c, on = (x, back) => (ink(x) === ink(back) ? ink(back) : x)
	return [[main, ink(main), on(accent, main)], [accent, ink(accent), on(main, accent)], [dark, ink(dark), on(accent, dark)], ['#FFFFFF', on(dark, '#FFFFFF'), on(main, '#FFFFFF')]]
}
const px = (x) => Math.max(200, Math.min(4000, parseInt(x) || 1080))
export const dims = computed(() => { if (s.type !== 'pic') return FRAMES[s.ra].slice(1, 3); const z = SIZES.find((x) => x[0] === s.size); return z ? [z[2], z[3]] : [px(s.cw), px(s.ch)] })
export const labels = computed(() => ({ size: s.size === 'auto' ? 'Auto' : s.size === 'own' ? dims.value.join(' × ') : s.size, len: `${s.len} s`, ra: FRAMES[s.ra][0] }))

/** Several different designs for a description, in the brand's own colours and font. A new `seed` puts the colours on other layouts. */
function designsFor(text, many, seed) {
	const { h, sub, pic } = wordsOf(text), [w, hh] = dims.value, colors = looks()
	return Array.from({ length: many }, (_, i) => {
		const photo = s.photos.length ? s.photos[(i + seed) % s.photos.length] : ''
		const [bg, tx, ac] = colors[(i + seed) % 4]
		const ly = (photo ? ['full', 'classic', 'band', 'side'] : ['classic', 'stack', 'band', 'side'])[i % 4]
		return { ...fromTemplate('buns'), art: '', tpl: '', base: [bg, tx, ac], h: text.trim() ? h : 'New this week', sub: text.trim() ? sub : '', bg, tx, ac, ft: brandOf().f, al: ly === 'stack' ? 'm' : 'l', pic: photo ? 'photo' : pic, ph: photo, ly, ra: `${w}:${hh}`, nm: s.name }
	})
}
/** Several different videos for a description. */
export const ideas = (o, many, seed = 0) => { const colors = looks(); return filmsFor({ photos: [], name: true, ...o }, many, seed, { words: wordsOf, caption: o.text.trim() ? captionFor(o.text) : '', font: () => brandOf().f, colors: (i) => { const [bg, tx, ac] = colors[(i + seed) % 4]; return i % 2 ? [ac, ink(ac), bg] : [bg, tx, ac] } }) } // every second film opens with a question, so its headline is the scene with the colours turned round
export async function make(more = false) {
	if (!s.text.trim() && !s.photos.length) { s.error = `Describe your ${s.type === 'pic' ? 'post' : KIND[s.type][0]} or add a photo first`; s.open = ''; return }
	if (s.busy || !(await room('ai'))) return
	countAi()
	Object.assign(s, { busy: true, made: null, open: '', error: '', seed: more ? s.seed + 1 : 0 })
	const type = s.type
	const made = type === 'pic' ? designsFor(s.text, MANY, s.seed) : ideas(s, MANY, s.seed)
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
/** The kinds there is a template for: the usual ones, then the admin's own. */
export const groups = computed(() => [...GROUPS, ...[...new Set(shelf.items.filter((t) => !t.group && t.type).map((t) => t.type))].slice(0, 12).map((x) => [x, x])].filter(([k]) => k === 'all' || stock.value.some((t) => t.group === k || t.type === k)))
/** Opens a template in the editor. */
export async function useOne(t) {
	if (s.taking) return
	s.taking = t.id
	try { newPost(t.d?.kit ? await useTemplate(t) : copy(designOf(t))); go('/post') } catch (error) { oops(error) } finally { s.taking = '' }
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
