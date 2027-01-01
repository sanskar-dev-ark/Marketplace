// Everything the screens show and change, in one place, so a change on one page is seen on all of them.
// It is kept in this browser (IndexedDB), pictures included. Brands and posts are also saved to the Marketplace API: see sync.js.
import { computed, reactive, toRaw, watch } from 'vue'
import { fromTemplate, template, titleOf } from './design'

/* ---------- days and times, always in the person's own time zone ---------- */
const two = (n) => String(n).padStart(2, '0')
export const isoDay = (date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
export const clock = reactive({ now: new Date() })
export const today = computed(() => isoDay(clock.now))
export const dateOf = (day, time = '12:00') => new Date(`${day}T${time || '12:00'}:00`)
export const addDays = (day, n) => { const d = dateOf(day); d.setDate(d.getDate() + n); return isoDay(d) }
export const weekday = (day) => (dateOf(day).getDay() + 6) % 7 // Monday is 0
export const daysBetween = (a, b) => Math.round((dateOf(b) - dateOf(a)) / 864e5)
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const monthOf = (day) => MONTHS[+day.slice(5, 7) - 1]
export const shortDay = (day) => `${+day.slice(8)} ${monthOf(day).slice(0, 3)}`
export const longDay = (day) => `${DAYS[weekday(day)]} ${+day.slice(8)} ${monthOf(day)}`
export const clockTime = (time) => { if (!time) return 'No time'; const [h, m] = time.split(':').map(Number); return `${h % 12 || 12}:${two(m)} ${h < 12 ? 'am' : 'pm'}` }
/** "Today, 5:00 pm", "Tomorrow, 8:00 am", "Thu 31 Dec, 8:00 am" */
export const whenOf = (post) => {
	if (!post.day) return 'No day yet'
	const day = post.day === today.value ? 'Today' : post.day === addDays(today.value, 1) ? 'Tomorrow' : post.day === addDays(today.value, -1) ? 'Yesterday' : `${DAYS[weekday(post.day)].slice(0, 3)} ${shortDay(post.day)}`
	return `${day}, ${post.time ? clockTime(post.time) : 'no time yet'}`
}
export const ago = (at) => {
	const minutes = Math.max(0, Math.round((clock.now - at) / 6e4))
	return minutes < 1 ? 'Just now' : minutes < 60 ? `${minutes} min` : minutes < 1440 ? `${Math.floor(minutes / 60)} hour${minutes < 120 ? '' : 's'}` : minutes < 2880 ? 'Yesterday' : shortDay(isoDay(new Date(at)))
}
export const initials = (name) => (name ?? '').trim().split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase() || '?'
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const NETWORK = { fb: 'Facebook', ig: 'Instagram', li: 'LinkedIn', g: 'Google' }
export const NETS = Object.keys(NETWORK)

/* ---------- what a new visitor starts with: the design's sample business ---------- */
const brand = (id, name, c, net) => ({ id, name, c, f: 'serif', phone: '', logo: '', photos: [], net, kit: 0, stale: false })
export const blankBrand = () => brand(newId(), '', ['#0F6B64', '#8FDCCB', '#15302D'], '')

function sample() {
	// The sample posts keep their weekdays, whatever week this is.
	const monday = addDays(isoDay(new Date()), -weekday(isoDay(new Date())))
	const shift = daysBetween('2026-12-28', monday)
	const P = [
		['dance', '2026-11-06', '09:00', 'done', 'fb ig', { fb: [1090, 51, 5, 14, 0], ig: [1760, 120, 9, 25, 11] }], ['chess', '2026-11-13', '08:00', 'done', 'fb ig', { fb: [1180, 66, 7, 10, 0], ig: [1490, 112, 10, 12, 9] }],
		['run-1', '2026-11-10', '09:00', 'done', 'fb ig', { fb: [1020, 61, 6, 9, 0], ig: [1540, 118, 9, 21, 10] }], ['yoga-1', '2026-11-17', '17:00', 'done', 'fb ig', { fb: [1130, 72, 9, 12, 0], ig: [1690, 141, 14, 24, 12] }],
		['film', '2026-11-20', '10:00', 'done', 'fb ig', { fb: [1260, 83, 12, 15, 0], ig: [1880, 158, 17, 27, 13] }], ['photo-1', '2026-11-24', '09:00', 'done', 'fb ig', { fb: [1090, 64, 8, 11, 0], ig: [1720, 134, 12, 19, 14] }],
		['choir', '2026-12-03', '09:00', 'done', 'fb ig', { fb: [1310, 74, 9, 13, 0], ig: [1650, 131, 12, 15, 14] }], ['ask', '2026-12-10', '12:00', 'done', 'fb ig', { fb: [980, 37, 18, 6, 0], ig: [1430, 88, 26, 9, 5] }],
		['hire', '2026-12-14', '10:00', 'done', 'fb ig li', { fb: [1560, 121, 27, 4, 0], ig: [1740, 167, 19, 3, 6], li: [690, 48, 9, 1, 0] }], ['two', '2026-12-17', '16:00', 'done', 'fb ig', { fb: [1220, 58, 6, 19, 0], ig: [1980, 142, 11, 31, 18] }],
		['pour', '2026-12-22', '08:00', 'done', 'fb ig li', { fb: [1840, 96, 14, 11, 0], ig: [2310, 188, 23, 17, 22], li: [420, 21, 3, 2, 0] }], ['open', '2026-12-28', '07:00', 'done', 'fb ig', { fb: [640, 28, 3, 2, 0], ig: [890, 61, 7, 4, 3] }],
		['cake', '2026-12-31', '17:00', 'sched', 'fb ig g'], ['closed', '2026-12-31', '08:00', 'sched', 'fb ig g'], ['run', '2027-01-01', '09:00', 'sched', 'fb ig'], ['buns', '2027-01-02', '07:30', 'sched', 'fb ig'], ['poll', '2027-01-02', '', 'draft', 'ig'],
		['kids', '2027-01-06', '10:00', 'sched', 'fb li'], ['photo', '2027-01-08', '09:00', 'sched', 'fb ig'], ['yoga', '2027-01-14', '17:00', 'sched', 'fb ig g']
	]
	const CAPTION = { pour: 'Bring a song, a poem or just your friends.\nThe stage is yours.', buns: 'Bring a plant, take one home. Saturday from 10, free for all.', open: 'Doors open at 7 every weekday. Come as you are.', two: 'Bring a friend this week and they come in free.', hire: 'We are looking for a coach. Full time, Tuesday to Saturday.', ask: 'Our book club needs its next read. What should it be?' }
	const posts = (brandId, scale, only) => P.filter(([k]) => !only || only.includes(k)).map(([k, day, time, status, nets, stats]) => ({
		id: `${brandId}-${k}`, brand: brandId, title: template(k.split('-')[0]).name, design: fromTemplate(k.split('-')[0]), caption: CAPTION[k] ?? template(k.split('-')[0]).name.replace(/[^?]$/, '$&.'), nets: nets.split(' '), day: addDays(day, shift), time, status, sample: true,
		...(stats && { stats: Object.fromEntries(Object.entries(stats).map(([n, x]) => [n, x.map((q) => Math.round(q * scale))])) })
	}))
	const C = [
		['pour', 'Priya', 'ig', 'Can I bring my own guitar?', 20, 'Yes, please do. We have a stand and a cable ready for you.'], ['ask', 'Tom', 'ig', 'Something short, please!', 65, 'Noted, Tom. Short stories are in the lead so far.'],
		['hire', 'Meera', 'fb', 'Is this full time?', 190, 'It is full time, Tuesday to Saturday. Send us a message and we will share the details.'], ['', 'Daniel', 'g', 'Friendly people, and they remember your name.', 1500, 'Thank you, Daniel. See you at the weekend.', 5],
		['pour', 'Sam', 'fb', 'Best night in town.', 9000, 'Thank you, Sam. See you at the next one.', 0, 'ans'], ['two', 'Ravi', 'fb', 'Does it include weekends?', 16000, 'It does, all week.', 0, 'ans']
	]
	return {
		cur: 'northside', brands: [brand('northside', 'Northside Club', ['#2456F0', '#A9C0FF', '#0E1B4D'], 'Facebook, Instagram, Google'), brand('harbour', 'Harbour Arts', ['#6A3BD1', '#FFB8D9', '#1D0E45'], 'Facebook, Instagram, Google')],
		posts: [...posts('northside', 1), ...posts('harbour', 0.38, ['choir', 'ask', 'two', 'dance', 'kids', 'chess', 'yoga', 'photo', 'yoga-1', 'photo-1'])],
		comments: C.map(([k, who, net, text, minutes, reply, stars = 0, state = 'new'], i) => ({ id: 'c' + i, brand: 'northside', post: k && 'northside-' + k, who, net, text, at: Date.now() - minutes * 6e4, reply, stars, state })),
		me: { name: 'Asha Rao', email: 'asha@northsideclub.example' },
		team: [{ id: 'a', n: 'Asha Rao', e: 'asha@northsideclub.example', r: 'owner', b: ['northside', 'harbour'], me: true }, { id: 's', n: 'Sam Lee', e: 'sam@northsideclub.example', r: 'admin', b: ['northside', 'harbour'] }, { id: 'l', n: 'Leena Shah', e: 'leena@northsideclub.example', r: 'editor', b: ['northside'] }, { id: 'n', n: 'noor@northsideclub.example', e: '', r: 'viewer', b: ['harbour'], w: true }],
		accounts: [['fb', 'Northside Juniors'], ['ig', '@northside.events'], ['ig', '@northside.cafe']].map(([n, name], i) => ({ id: `${n}:s${i}`, n, name, real: false, brands: ['northside'] })),
		draft: null, create: null, video: null, from: '', screens: {}
	}
}

/* ---------- keeping it ---------- */
export const db = reactive(sample())
export const saving = reactive({ failed: false })
const KEY = 'everything-1'
let shelf // the open database, or nothing where the browser does not allow one
const open = () => new Promise((done) => {
	try {
		const asked = indexedDB.open('marketplace', 1)
		asked.onupgradeneeded = () => asked.result.createObjectStore('kept')
		asked.onsuccess = () => done(asked.result)
		asked.onerror = asked.onblocked = () => done(null)
	} catch { done(null) }
})
const deal = (mode, work) => new Promise((done, fail) => { const t = shelf.transaction('kept', mode); const asked = work(t.objectStore('kept')); t.oncomplete = () => done(asked.result); t.onerror = t.onabort = () => fail(t.error) })
const copy = (x) => { const r = toRaw(x); return Array.isArray(r) ? r.map(copy) : r && typeof r === 'object' && !(r instanceof Blob) ? Object.fromEntries(Object.entries(r).map(([k, y]) => [k, copy(y)])) : r }
export { copy }

// Another tab or window of the app shows the same things.
const others = 'BroadcastChannel' in window ? new BroadcastChannel('marketplace') : null
let timer, incoming = false
async function keep() {
	clearTimeout(timer)
	timer = 0
	if (!shelf) return
	try { await deal('readwrite', (s) => s.put(copy(db), KEY)); saving.failed = false; others?.postMessage('changed') } catch { saving.failed = true }
}
async function read() {
	const kept = await deal('readonly', (s) => s.get(KEY)).catch(() => null)
	if (kept) { incoming = true; Object.assign(db, kept) }
}
export async function start() {
	shelf = await open()
	if (shelf) await read()
	incoming = false // nothing watches yet, so the first change made here must be kept
	watch(db, () => { if (incoming) { incoming = false; return } clearTimeout(timer); timer = setTimeout(keep, 250) }, { deep: true })
	others?.addEventListener('message', () => { if (!timer) read() })
	const leaving = () => { if (timer) keep() }
	addEventListener('pagehide', leaving)
	document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); else clock.now = new Date() })
	setInterval(() => { clock.now = new Date() }, 30_000)
}
/** Larger files, such as video clips, are kept on their own so they are not written again with every change. */
export const keepFile = (id, blob) => (shelf ? deal('readwrite', (s) => s.put(blob, 'file-' + id)) : Promise.resolve())
export const readFile = (id) => (shelf ? deal('readonly', (s) => s.get('file-' + id)) : Promise.resolve(null))
export const filesKept = () => (shelf ? deal('readonly', (s) => s.getAllKeys()).then((all) => all.filter((k) => String(k).startsWith('file-')).map((k) => k.slice(5))) : Promise.resolve([]))
export const dropFile = (id) => (shelf ? deal('readwrite', (s) => s.delete('file-' + id)) : Promise.resolve())
/** Back to the sample business, on this device. */
export function startOver() { Object.assign(db, sample()) }

/* ---------- who may do what ---------- */
const CAN = { owner: ['create', 'reply', 'accounts', 'brands', 'team', 'plan'], admin: ['create', 'reply', 'accounts', 'brands', 'team'], editor: ['create', 'reply'], viewer: [] }
export const ROLE = { owner: 'Owner', admin: 'Admin', editor: 'Editor', viewer: 'Viewer' }
/** The owner can look at the app the way one person of the team sees it: `id` is that person. */
export const seeing = reactive({ id: '' })
export const person = computed(() => db.team.find((p) => p.id === seeing.id) ?? db.team.find((p) => p.me))
/** Who is using the app, as its menus show it. */
export const self = computed(() => (seeing.id && person.value ? { name: person.value.n, email: person.value.e || person.value.n } : db.me))
export const can = (what) => !person.value || (CAN[person.value.r] ?? []).includes(what)
/** The brands this person may open. */
export const myBrands = computed(() => { const p = person.value; return !p || p.me || p.r === 'owner' ? db.brands : db.brands.filter((b) => p.b.includes(b.id)) })

/* ---------- brands ---------- */
export const brandById = (id) => db.brands.find((b) => b.id === id)
export const brandOf = (post) => (post && brandById(post.brand)) || myBrands.value.find((b) => b.id === db.cur) || myBrands.value[0] || db.brands[0]
export const useBrand = (id) => { db.cur = id }

/* ---------- posts ---------- */
export const postById = (id) => db.posts.find((p) => p.id === id)
const order = (p) => p.day + (p.time || '99')
export const posts = computed(() => db.posts.filter((p) => p.brand === brandOf().id).sort((a, b) => (order(a) < order(b) ? -1 : 1)))
/** A sample post whose time has come counts as posted. Real ones wait for the API to say so. */
export const statusOf = (p) => (p.sample && p.status === 'sched' && dateOf(p.day, p.time) <= clock.now ? 'done' : p.status)
export const STATUS = { draft: 'Draft', sched: 'Scheduled', now: 'Publishing', done: 'Posted', err: 'Failed' }
export const nextUp = computed(() => posts.value.filter((p) => statusOf(p) === 'sched' && p.time))
export const posted = computed(() => posts.value.filter((p) => statusOf(p) === 'done' || statusOf(p) === 'err'))
export const canEdit = (p) => can('create') && ['sched', 'draft', 'err'].includes(statusOf(p))

/** Opens a post, or a new design, in the editor. */
export function edit(post) {
	db.draft = { brand: brandById(post.brand) ? post.brand : brandOf().id, id: post.id ?? '', design: copy(post.design), video: post.video ? { ...post.video } : null, caption: post.caption ?? '', nets: post.nets ? [...post.nets] : null, to: post.to ? [...post.to] : null, day: post.day ?? '', time: post.time ?? '', when: 'later', key: newId(), planned: !!(post.id && post.day), dirty: false }
}
/** A caption from the design's own words. It follows the design until the person writes one. */
export const captionOf = (design) => { const line = `${titleOf(design)}${design.sub ? (/[?!.]$/.test(titleOf(design)) ? ' ' : '. ') + design.sub : ''}`.trim(); return `${line}${/[?!.]$/.test(line) || !line ? '' : '.'}\n\n#${brandOf().name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')}`.trim() }
export function newPost(design, caption = '') { edit({ design, caption: caption || captionOf(design) }); db.draft.auto = !caption }

/* ---------- comments ---------- */
export const comments = computed(() => db.comments.filter((c) => c.brand === brandOf().id).sort((a, b) => b.at - a.at))
export const fresh = computed(() => comments.value.filter((c) => c.state === 'new'))

/** Keeps the small choices of one screen (its `state`) after leaving it. */
export function remember(name, first) {
	db.screens[name] = { ...first, ...db.screens[name] }
	return db.screens[name] // read again: only what comes out of `db` is watched by the page
}
