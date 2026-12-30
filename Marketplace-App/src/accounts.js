// The social accounts. A brand can use several on one network, and an account can serve several brands (`brands`: null means all).
// The API keeps one sign-in per network for now and posts to one of its pages: that one is `live`. Accounts added beside it are samples:
// they can be chosen everywhere, but nothing is sent to them until the API can hold more.
import { computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { user } from './api'
import { NETS, brandOf, db, newId } from './store'

// The design's short names for the networks, and what one place to post to is called there.
export const NETWORKS = { fb: ['facebook', 'page'], ig: ['instagram', 'profile'], li: ['linkedin', 'profile'], g: ['google_business', 'location'], x: ['x'], yt: ['youtube'] }
export const NAMES = { fb: 'Facebook', ig: 'Instagram', li: 'LinkedIn', g: 'Google', x: 'X', yt: 'YouTube' }
export const nounOf = (n) => NETWORKS[n][1]
export const s = reactive({ list: null, places: {}, busy: false, ready: false, message: '', box: '', n: 'fb', id: '' })

const of = (k) => s.list?.find((a) => a.network === NETWORKS[k][0])
export const signedIn = (n) => { const a = of(n); return !!(a?.connected || a?.needsChoice || a?.needsReconnect) }
export const switchedOff = (n) => !!s.list && !of(n)?.available
export const needSignIn = computed(() => s.list?.filter((a) => a.needsReconnect).length ?? 0)

/* ---------- the list ---------- */
const serves = (a, brand) => a.brands === null || a.brands.includes(brand)
const liveOn = (n) => { const p = s.places[n]?.find((x) => x.selected); return p ? `${n}:${p.id}` : '' }
const seen = (a) => { const again = a.real && !!of(a.n)?.needsReconnect; return { ...a, again, on: !again, live: a.real && liveOn(a.n) === a.id } }
export const accounts = computed(() => db.accounts.map(seen))
export const accountsFor = (brand) => accounts.value.filter((a) => serves(a, brand))
/** Those of the brand in use. */
export const mine = computed(() => accountsFor(brandOf().id))
/** The accounts that at least one brand uses: these count for the plan. */
export const used = computed(() => db.accounts.filter((a) => a.brands === null || a.brands.length).length)
const netOf = (id) => id.split(':')[0]
/** One account by its id. One that is gone, or was never connected, still says which network it was for. */
export const accountOf = (id) => accounts.value.find((a) => a.id === id) ?? { id, n: netOf(id), name: NAMES[netOf(id)], gone: true, on: false }
export const netsOf = (ids) => NETS.filter((n) => ids.some((id) => netOf(id) === n))
/** Where a post goes. Posts from before accounts could be chosen only know their networks. */
export const goesTo = (post) => post.to?.length ? post.to.map(accountOf) : (post.nets ?? []).map((n) => ({ id: n, n, name: NAMES[n], on: true, plain: true }))
/** How it went on this account. The API answers per network, so with several accounts there the answer is that of the live one. */
export const resultOf = (post, a) => (a.live || goesTo(post).filter((x) => x.n === a.n).length === 1 ? post.results?.[a.n] : null)
/** Accounts for a post that only knows its networks: the live one, or the first there is. */
export const idsFor = (nets) => nets.map((n) => { const all = mine.value.filter((a) => a.n === n); return (all.find((a) => a.live) ?? all[0])?.id ?? `${n}:` })
/** What a new post starts with: the accounts that really send, or the samples where there are none. */
export const usual = computed(() => { if (!s.ready) return []; const on = mine.value.filter((a) => a.on), live = on.filter((a) => a.live); return (live.length ? live : on).map((a) => a.id) })
/** The networks of these accounts that the API can post to. */
export const sending = (post) => (post.to?.length ? post.nets.filter((n) => post.to.includes(liveOn(n))) : post.nets)

/** The four networks posts can go to, and whether the brand in use has an account there. */
export const networks = computed(() => NETS.map((n) => { const all = mine.value.filter((x) => x.n === n), on = all.filter((x) => x.on); return { n, name: NAMES[n], on: !!on.length, again: !on.length && all.some((x) => x.again), half: !all.length && !!of(n)?.needsChoice, account: on.map((x) => x.name).join(', ') } }))
export const connected = computed(() => networks.value.filter((x) => x.on))

async function load() {
	try {
		s.list = await user.get('/connections')
		await Promise.all(NETS.map(async (k) => { s.places[k] = of(k)?.connected || of(k)?.needsChoice ? await user.get(`/connections/${NETWORKS[k][0]}/choices`) : [] }))
		// The pages of each sign-in join the list; the one that posts go to serves every brand until that is changed.
		const there = NETS.flatMap((n) => s.places[n].filter((p) => p.canPost).map((p) => ({ id: `${n}:${p.id}`, n, name: p.name, live: p.selected })))
		db.accounts = db.accounts.filter((a) => !a.real || there.some((p) => p.id === a.id))
		for (const p of there) { const a = db.accounts.find((x) => x.id === p.id); if (a) a.name = p.name; else db.accounts.push({ id: p.id, n: p.n, name: p.name, real: true, brands: p.live ? null : [] }) }
	} finally { s.ready = true }
}
let first
export const loadOnce = () => (first ??= load().catch(() => { first = null }))

/** One piece of work at a time; what goes wrong is shown at the top. */
async function run(work) {
	if (s.busy) return
	Object.assign(s, { busy: true, message: '' })
	try { await work() } catch (error) { s.message = error.message } finally { s.busy = false }
}
const api = (k, rest) => `/connections/${NETWORKS[k][0]}${rest}`

/* ---------- what can be done ---------- */
// Back to this same page afterwards, with nothing else in the address.
export const signIn = (k) => run(async () => { location.assign((await user.post(api(k, '/start'), { returnUrl: location.origin + '/accounts' })).signInUrl) })
/** Makes this page the one the API posts to on its network. */
export const makeLive = (a) => run(async () => {
	await user.post(api(a.n, '/select'), { id: a.id.slice(a.n.length + 1) })
	s.box = ''
	await load()
	turn(a, brandOf().id, true)
	s.message = `Posts now go to ${a.name} on ${NAMES[a.n]}.`
})
export const disconnect = (k) => run(async () => { await user.remove(api(k, '')); s.box = ''; await load(); s.message = `${NAMES[k]} is disconnected.` })
/** Switches an account on or off for one brand. */
export function turn(a, brand, on) {
	const x = db.accounts.find((y) => y.id === a.id)
	if (!x) return
	const now = x.brands ?? db.brands.map((b) => b.id)
	const next = on ? [...new Set([...now, brand])] : now.filter((id) => id !== brand)
	x.brands = x.brands === null && on ? null : next
}
export function addSample(n, name) {
	db.accounts.push({ id: `${n}:s${newId()}`, n, name: n === 'ig' ? '@' + name.replace(/^@/, '').replace(/\s+/g, '').toLowerCase() : name, real: false, brands: [brandOf().id] })
	Object.assign(s, { box: '', message: `${db.accounts.at(-1).name} is added as a sample.` })
}
export function dropSample(a) { db.accounts = db.accounts.filter((x) => x.id !== a.id); Object.assign(s, { box: '', message: `${a.name} is removed.` }) }
export const openBox = (box, n, id = '') => Object.assign(s, { box, n, id, message: '' })

async function finish({ network, state, code, error }) {
	const k = Object.keys(NETWORKS).find((key) => NETWORKS[key][0] === network)
	if (!k) return
	if (error) { s.message = error === 'cancelled' ? 'You cancelled the sign-in. Nothing was connected.' : 'The sign-in did not work. Please try again.'; return }
	const result = await user.post(api(k, '/finish'), { state, code })
	await load()
	if (result.needsChoice) openBox('pick', k)
	else s.message = `${NAMES[k]} is connected.`
}
/** For the Accounts pages: loads the list, and finishes a sign-in that comes back to this page. */
export function useAccounts() {
	const route = useRoute(), router = useRouter()
	Object.assign(s, { message: '', box: '' })
	onMounted(() => run(async () => {
		const { network, state, code, error } = route.query
		// Taken out of the address at once, so they are not kept in the history or sent again on a reload.
		if (network) await router.replace('/accounts')
		await load()
		if (network && state) await finish({ network, state, code, error })
	}))
}
