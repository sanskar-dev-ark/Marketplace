// The company admin's side. Users, plans and partner apps are samples kept in this browser; brands and templates changed here are the ones the user's pages show.
import { computed } from 'vue'
import { oops, say } from './actions'
import { TEMPLATES, fromTemplate, ink } from './design'
import { NETS, addDays, brandById, copy, db, isoDay, newId, statusOf, today } from './store'
import { saveBrand } from './sync'

const own = (h, sub, bg, ac, pic = 'shape', ly = 'classic') => ({ ...fromTemplate('buns'), art: '', tpl: '', base: [bg, ink(bg), ac], h, sub, bg, tx: ink(bg), ac, ft: 'serif', al: 'l', pic, ly })
const first = () => {
	const U = (id, n, person, type, nets, posts, ai, plan = 'free', st = 'Active', brands = [id], app = '', team = 1, own = {}) => ({ id, n, person, type, nets: nets.split(' ').filter(Boolean), posts, ai, plan, own, st, brands, app, team })
	const K = (n, end, days, last, ips, admin = false, off = false) => ({ id: n.toLowerCase().replace(/\W/g, '') + end, n, end, made: Date.now() - days * 864e5, last: last && Date.now() - last * 6e4, ips, admin, off })
	const B = (id, name, c) => ({ id, name, c, f: 'serif', phone: '', logo: '', photos: [] })
	const T = (key, aud, posts, st = 'pub') => ({ id: key, name: TEMPLATES.find((t) => t.key === key).name, key, group: TEMPLATES.find((t) => t.key === key).group, aud, posts, st, to: 'all' })
	const X = (id, name, aud, posts, d, st = 'pub') => ({ id, name, group: 'new', aud, posts, st, to: 'aud', d: { ...d, can: { txt: true, pic: true, col: false, lay: false } } })
	return {
		company: { name: 'Northline', logo: '', zone: 'Asia/Kolkata', plan: 'free' }, me: { name: 'Kiran Patel', email: 'kiran@northline.example' },
		users: [U('me', 'Northside Club', 'Asha Rao', 'club', '', 0, 64, 'growth', 'Active', ['northside', 'harbour']), U('nera', 'Studio Nera', 'Nera Costa', 'salon', 'fb ig', 18, 81, 'growth', 'Active', ['nera'], 'card', 3), U('pulse', 'Pulse Gym', 'Imran Shah', 'gym', 'fb ig', 22, 196, 'growth', 'Active', ['pulse'], '', 4, { posts: 80 }), U('bright', 'Brightside', 'Dr Lena Hall', 'clinic', 'fb g', 9, 24, 'free', 'Active', ['bright'], 'diary'), U('key', 'Keystone', 'Paul Adeyemi', 'property', 'fb li', 14, 52, 'business', 'Active', ['key'], 'card', 6), U('fern', 'Fern & Field', 'Maya Lind', 'shop', 'fb ig', 7, 21, 'free', 'Blocked'), U('hill', 'Hillside Books', 'Jon Park', 'shop', '', 0, 0, 'free', 'Invited', [])],
		plans: [{ id: 'free', n: 'Free', price: 0, posts: 10, accounts: 4, brands: 1, people: 1, ai: 30 }, { id: 'growth', n: 'Growth', price: 999, posts: 60, accounts: 10, brands: 3, people: 5, ai: 300 }, { id: 'business', n: 'Business', price: 2999, posts: null, accounts: 40, brands: 10, people: 25, ai: 1500 }],
		apps: [
			{ id: 'diary', n: 'Doctor Diary', color: '#0F6B64', logo: '', site: 'https://doctordiary.example', back: 'https://doctordiary.example/home', st: 'Active', users: 412, max: 1000, used: 3150, lim: 5000, tm: 'gpt-6.2-sol', im: 'gpt-image-2.6-flare', keys: [K('Live server', '7c02', 64, 3, ['203.0.113.24', '203.0.113.25']), K('Admin tools', 'e4d8', 40, 2900, ['203.0.113.24'], true), K('First test', 'a91f', 90, 86400, [], false, true)] },
			{ id: 'card', n: 'vCardNest', color: '#5A1FD1', logo: '', site: 'https://vcardnest.example', back: 'https://vcardnest.example', st: 'Active', users: 164, max: 200, used: 620, lim: 2000, tm: 'gpt-6.2-sol', im: 'gpt-image-2.6-flare', keys: [K('Live server', '5b1e', 21, 45, ['198.51.100.7'])] },
			{ id: 'paper', n: 'Paperway Stationery', color: '#B3261E', logo: '', site: 'https://paperway.example', back: 'https://paperway.example', st: 'Blocked', users: 48, max: 100, used: 310, lim: 1000, tm: 'gpt-6.2-sol', im: 'gpt-image-2.6-flare', keys: [K('Live server', '90fd', 120, 20160, [])] }],
		brands: [B('nera', 'Studio Nera', ['#8E1F5E', '#F5D3E3', '#2B0A1C']), B('pulse', 'Pulse Gym', ['#15181C', '#2BEA8F', '#0B3B2B']), B('bright', 'Brightside', ['#0F6B64', '#D3EEE8', '#0A2F2C']), B('key', 'Keystone', ['#2F4C66', '#F8C6C4', '#14222F']), B('fern', 'Fern & Field', ['#23463A', '#FFB9D0', '#14251F'])],
		auds: [['food', 'Clubs and venues', 'Neighbourhood regulars. Friendly and short. Avoid promises about places.'], ['beauty', 'Salons and spas', 'Returning clients. Calm and confident. Avoid before-and-after promises.'], ['fit', 'Gyms', 'People starting out. Direct and friendly. Avoid talk of weight loss.'], ['care', 'Clinics', 'Families nearby. Reassuring and plain. Never mention a patient.'], ['prop', 'Property', 'Local buyers. Factual. Avoid pressure to act fast.'], ['shop', 'Shops', 'People who browse. Light and specific. Avoid heavy discounts.']].map(([id, n, note]) => ({ id, n, note })),
		tpl: [T('two', 'food', 14), T('closed', 'all', 11), T('hire', 'all', 9), X('soft', 'Colour that grows out softly', 'beauty', 8, own('Softly grown out', 'Book this week', '#F5D3E3', '#8E1F5E')), X('six', 'The 6 am club', 'fit', 7, own('The 6 am club', 'Monday to Friday', '#15181C', '#2BEA8F', 'shape', 'band')), X('check', 'Time for a check-up?', 'care', 6, own('Time for a check-up?', 'Book online', '#0F6B64', '#D3EEE8')), X('house', 'Open house, Sunday 2 to 4', 'prop', 5, own('Open house', 'Sunday, 2 to 4', '#2F4C66', '#F8C6C4', 'shape', 'stack')),
			T('pour', 'food', 5), T('run', 'fit', 4), T('yoga', 'fit', 4), T('film', 'food', 3), X('linen', 'New in: linen', 'shop', 0, own('New in: linen', 'In store now', '#23463A', '#FFB9D0'), 'draft'), T('cake', 'food', 0), ...['buns', 'open', 'kids', 'ask', 'dance', 'photo', 'chess', 'poll', 'choir'].map((k) => T(k, 'food', 0))],
		admins: [{ id: 'k', n: 'Kiran Patel', e: 'kiran@northline.example', me: true }, { id: 'e', n: 'Elena Brooks', e: 'elena@northline.example' }, { id: 'o', n: 'Omar Haddad', e: 'omar@northline.example', w: true }],
		log: [{ t: 'Kiran Patel blocked Fern & Field', at: Date.now() - 36e5 }, { t: 'Elena Brooks published “New Year opening hours” to everyone', at: Date.now() - 26 * 36e5 }, { t: 'Kiran Patel invited Hillside Books', at: Date.now() - 6 * 864e5 }]
	}
}
/** What was kept by an earlier version gets the parts it did not have. Done once, before the first page. */
export function settle() {
	const a = db.screens.admin
	if (!a) return
	const now = first()
	for (const k of Object.keys(now)) a[k] ??= now[k]
	a.company.plan ??= 'free'
	a.users.forEach((u) => {
		const like = now.users.find((x) => x.id === u.id)
		if (u.plan === undefined) Object.assign(u, { plan: like?.plan ?? 'free', own: u.lim !== undefined && u.lim !== 100 ? { ai: u.lim } : like?.own ?? {}, app: like?.app ?? '', team: like?.team ?? 1 })
		if (u.st === 'Suspended') u.st = 'Blocked'
		delete u.lim
	})
	delete a.companies
}
/** Everything the admin keeps. */
export const adm = new Proxy({}, { get: (_, k) => (db.screens.admin ??= first())[k], set: (_, k, x) => { (db.screens.admin ??= first())[k] = x; return true } })
export const TYPES = ['club', 'cafe', 'salon', 'gym', 'clinic', 'property', 'shop', 'other']
const AUD = { club: 'food', cafe: 'food', salon: 'beauty', gym: 'fit', clinic: 'care', property: 'prop', shop: 'shop' }

export const log = (text) => { adm.log = [{ t: `${adm.me.name} ${text}`, at: Date.now() }, ...adm.log].slice(0, 30) }
/** Makes a change to one of the lists, notes it, and offers Undo. */
export function change(list, text, noted, work) {
	const was = copy(adm[list])
	const logged = adm.log
	work()
	if (noted) log(noted)
	say(text, { label: 'Undo', go: () => { adm[list] = was; adm.log = logged } })
}

/* The first user is the business of the user's own pages, so its numbers are the real ones of this app. */
export const users = computed(() => adm.users.map((u) => {
	if (u.id !== 'me') return u
	const month = today.value.slice(0, 7)
	const mine = db.posts.filter((p) => p.day.startsWith(month) && ['done', 'sched', 'now'].includes(statusOf(p)))
	return { ...u, n: brandById('northside')?.name ?? db.brands[0].name, person: db.me.name, posts: mine.length, nets: NETS.filter((n) => mine.some((p) => p.nets.includes(n))), brands: db.brands.map((b) => b.id), team: db.team.length }
}))
export const brands = computed(() => [...db.brands, ...adm.brands])
export const brandNamed = (id) => brands.value.find((b) => b.id === id)
export const markOf = (u) => brandNamed(u.brands[0]) ?? { name: u.n, c: ['#5A5E69'], f: 'modern' }
export const isOwn = (b) => db.brands.some((x) => x.id === b.id)
export async function keepBrand(b, to) {
	const real = isOwn(b)
	const target = (real ? db.brands : adm.brands).find((x) => x.id === b.id)
	Object.assign(target, copy(to), real ? { changed: true } : {})
	log(`changed the brand ${target.name}`)
	if (real) await saveBrand(target).catch(oops)
	say('Brand saved. Its designs now use it.')
}
export function addBrand() { const id = newId(); adm.brands.push({ id, name: 'New brand', c: ['#2456F0', '#A9C0FF', '#101114'], f: 'serif', phone: '', logo: '', photos: [] }); log('added a brand'); return id }
export const month = computed(() => ({ posts: users.value.reduce((n, u) => n + u.posts, 0), ai: adm.users.reduce((n, u) => n + u.ai, 0), active: adm.users.filter((u) => u.st === 'Active').length }))
export const recently = (at) => isoDay(new Date(at)) >= addDays(today.value, -1)

/* ---------- templates ---------- */
export const designOf = (t) => t.d ?? fromTemplate(t.key)
export const audience = (id) => adm.auds.find((a) => a.id === id)?.n ?? 'Everyone'
/** The templates that the business of the user's pages may use. */
export const library = computed(() => adm.tpl.filter((t) => t.st === 'pub' && (t.to === 'all' || (t.to === 'aud' ? t.aud === 'all' || t.aud === AUD[adm.users.find((u) => u.id === 'me')?.type ?? 'club'] : t.some?.includes('me')))))
