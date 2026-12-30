// The signed-in person's social accounts, from the Marketplace API, in the shape the two Accounts screens show.
import { computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { user } from './api'

// The design's short names for the networks, and what one place to post to is called there.
export const NETWORKS = { fb: ['facebook', 'page'], ig: ['instagram', 'profile'], li: ['linkedin', 'profile'], g: ['google_business', 'location'], x: ['x'], yt: ['youtube'] }
const NAMES = { fb: 'Facebook', ig: 'Instagram', li: 'LinkedIn', g: 'Google', x: 'X', yt: 'YouTube' }
const s = reactive({ list: null, places: {}, open: '', busy: false, message: '', step: 0, network: 'fb', pick: '' })

const of = (k) => s.list?.find((a) => a.network === NETWORKS[k][0])
const working = (a) => a?.connected && !a.needsReconnect
export const needSignIn = computed(() => s.list?.filter((a) => a.needsReconnect).length ?? 0)

/** The four networks posts can go to, and whether each one is ready. */
export const networks = computed(() => ['fb', 'ig', 'li', 'g'].map((n) => { const a = of(n); return { n, name: NAMES[n], on: !!working(a), again: !!a?.needsReconnect, half: !!a?.needsChoice, account: a?.accountName ?? '' } }))
export const connected = computed(() => networks.value.filter((x) => x.on))

async function load() {
	s.list = await user.get('/connections')
	await Promise.all(Object.keys(NETWORKS).filter((k) => of(k)?.connected || of(k)?.needsChoice).map(async (k) => { s.places[k] = await user.get(`/connections/${NETWORKS[k][0]}/choices`) }))
}

/** One piece of work at a time; what goes wrong is shown at the top. */
async function run(work) {
	if (s.busy) return
	Object.assign(s, { busy: true, message: '' })
	try { await work() } catch (error) { s.message = error.message } finally { s.busy = false }
}

const initials = (name) => { const w = name.replace('@', '').split(/[\s.]+/).filter(Boolean); return ((w[0]?.[0] ?? '?') + (w.length > 1 ? w.at(-1)[0] : '')).toUpperCase() }
const api = (k, rest) => `/connections/${NETWORKS[k][0]}${rest}`
// Back to this same page afterwards, with nothing else in the address.
const signIn = (k) => run(async () => { location.assign((await user.post(api(k, '/start'), { returnUrl: location.origin + '/accounts' })).signInUrl) })
const choose = (k, id) => run(async () => { await user.post(api(k, '/select'), { id }); s.step = 0; await load(); s.message = `Posts now go to ${of(k).accountName} on ${NAMES[k]}.` })
const disconnect = (k) => run(async () => { await user.remove(api(k, '')); s.step = 0; delete s.places[k]; await load(); s.message = `${NAMES[k]} is disconnected.` })
const ask = (k, step) => Object.assign(s, { network: k, step, message: '', pick: s.places[k]?.find((p) => p.selected)?.id ?? '' })

async function finish({ network, state, code, error }) {
	const k = Object.keys(NETWORKS).find((key) => NETWORKS[key][0] === network)
	if (!k) return
	if (error) { s.message = error === 'cancelled' ? 'You cancelled the sign-in. Nothing was connected.' : 'The sign-in did not work. Please try again.'; return }
	const result = await user.post(api(k, '/finish'), { state, code })
	await load()
	s.open = k
	if (result.needsChoice) ask(k, 2)
	else s.message = `${NAMES[k]} is connected.`
}

let first
/** Only for the red number in the menu: a problem here is shown on the Accounts page, not on every page. */
export const loadOnce = () => (first ??= load().catch(() => { first = null }))

export function useAccounts() {
	const route = useRoute()
	const router = useRouter()
	Object.assign(s, { message: '', step: 0 })
	onMounted(() => run(async () => {
		const { network, state, code, error } = route.query
		// Taken out of the address at once, so they are not kept in the history or sent again on a reload.
		if (network) await router.replace('/accounts')
		await load()
		if (network && state) await finish({ network, state, code, error })
		else if (!s.open) s.open = Object.keys(NETWORKS).find((k) => of(k)?.connected) ?? ''
	}))

	return computed(() => {
		const k = s.network
		const name = NAMES[k]
		const noun = NETWORKS[k][1]
		const pick = s.places[k]?.find((p) => p.id === s.pick)
		const v = {
			count: Object.keys(NETWORKS).filter((n) => working(of(n))).length, busy: s.busy,
			gone: !!s.message, gmsg: s.message, undo: () => { s.message = '' },
			adding: s.step > 0, close: () => { s.step = 0 }, st1: s.step === 1, st2: s.step === 2, st3: s.step === 3, an: name,
			at: s.step === 3 ? `Disconnect ${name}?` : s.step === 2 ? `Choose a ${noun}` : `Connect ${name}`,
			cont: () => signIn(k), cut: () => disconnect(k),
			np: (s.places[k] ?? []).map((p, i) => ({ n: p.canPost ? p.name : `${p.name} (cannot post)`, ini: initials(p.name), on: p.id === s.pick, bt: i ? '1px solid #E3E4E9' : '0', bd: p.id === s.pick ? '#2152F3' : '#8E929D', bg: p.id === s.pick ? '#2152F3' : '#fff', go: () => { if (p.canPost) s.pick = p.id } })),
			zero: !pick || s.busy, ac: pick ? `Use ${pick.name}` : `Choose a ${noun}`, fin: () => { if (pick) choose(k, pick.id) }
		}
		for (const n of Object.keys(NETWORKS)) {
			const a = of(n)
			const has = !!(a?.connected || a?.needsChoice || a?.needsReconnect)
			Object.assign(v, {
				['has_' + n]: has, ['no_' + n]: !has, ['off_' + n]: !!a && !a.available && !a.byHand, ['can_' + n]: !!a?.available && !a.byHand,
				['op_' + n]: has && s.open === n, ['ro_' + n]: s.open === n ? '90deg' : '0deg', ['tg_' + n]: () => { s.open = s.open === n ? '' : n },
				['sm_' + n]: a?.needsReconnect ? 'Sign in again' : a?.needsChoice ? `Almost done: choose a ${NETWORKS[n][1]}` : a?.accountName ?? '', ['sc_' + n]: a?.needsReconnect || a?.needsChoice ? '#B42318' : '#5A5E69',
				['ad_' + n]: () => ask(n, 1), ['qb_' + n]: !!a?.needsReconnect && s.open !== n, ['qf_' + n]: () => signIn(n), ['is_' + n]: k === n,
				['L_' + n]: has ? [{
					who: a.connectedAt ? 'Connected on ' + new Date(a.connectedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'Connected', ini: initials(NAMES[n]), bad: !!a.needsReconnect, fix: () => signIn(n), cl: `Disconnect ${NAMES[n]}`, cut: () => ask(n, 3),
					pages: (s.places[n] ?? []).filter((p) => p.canPost).map((p) => ({ n: p.name, ini: initials(p.name), on: p.selected, lab: `${p.name}, use for posting`, fg: p.selected ? '#101114' : '#5A5E69', tb: p.selected ? '#2152F3' : '#8E929D', tj: p.selected ? 'flex-end' : 'flex-start', go: () => { if (!p.selected) choose(n, p.id) } }))
				}] : []
			})
		}
		return v
	})
}
