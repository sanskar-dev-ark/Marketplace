// Coming in from a partner app: Doctor Diary sends the person to /open?app=diary&code=…, where the code is made by its server, works once and
// for a short time. The API cannot check such a code yet, so the words `sample`, `new`, `expired` and `used` stand in for real ones.
// Where "Back to the app" leads is taken from the admin's list of apps, never from the address, so a link cannot send people elsewhere.
import { computed, reactive, watch } from 'vue'
import { say } from './actions'
import { appOf, from } from './apps'
import { me } from './plans'
import { go, router } from './router'
import { ROLE, can, db, person, seeing } from './store'
import { small } from './travel'

export const entry = reactive({ state: 'busy', id: '' })
export const entryApp = computed(() => appOf(entry.id))
const WAIT = 1500
let turn = 0
export async function enter({ app = '', code = '' }) {
	const mine = ++turn
	Object.assign(entry, { state: 'busy', id: app })
	await new Promise((done) => setTimeout(done, WAIT))
	if (mine !== turn) return
	const a = appOf(app)
	entry.state = !a || !code ? 'bad' : a.st === 'Blocked' ? 'blocked' : ['expired', 'used'].includes(code) ? 'old' : code === 'new' && a.max != null && a.users >= a.max ? 'full' : ['sample', 'new'].includes(code) ? 'done' : 'bad'
	if (entry.state !== 'done') return
	db.from = a.id
	setTimeout(async () => { if (mine === turn && await go(paused.value ? '/paused' : '/home')) paused.value || say(`Signed in from ${a.n}`) }, 650)
}
export const leaveEntry = () => { turn++ }
/** Back to the partner app. Sample addresses lead nowhere, so they only say so. */
export function goBack(a) {
	if (/\.example$/.test(new URL(a.back).hostname)) return say(`${a.n} opens here once its real address is set. ${new URL(a.back).hostname} is a sample.`, null, false)
	location.assign(a.back)
}

/* ---------- who may open what ---------- */
/** Why this person cannot use the app now: their own account or the app they came from is blocked. */
export const paused = computed(() => (me.value?.st === 'Blocked' ? 'you' : from.value?.st === 'Blocked' ? 'app' : ''))
const NEEDS = { '/new': 'create', '/post': 'create', '/post/publish': 'create', '/video': 'create', '/drafts': 'create', '/accounts': 'accounts', '/brands/kit': 'brands', '/brands/new': 'brands', '/team': 'team', '/team/invite': 'team', '/plan': 'plan' }
const OPEN = ['/', '/login', '/signup', '/open', '/paused']
const isUser = (path) => !OPEN.includes(path) && !path.startsWith('/admin')
export function guard() {
	router.beforeEach((to) => {
		if (to.path === '/paused') return paused.value ? true : '/home'
		if (to.path.startsWith('/admin')) { seeing.id = ''; return true }
		if (!isUser(to.path)) return true
		if (paused.value) return '/paused'
		const needs = to.path === '/brands' && !small.matches ? 'brands' : NEEDS[to.path]
		if (!needs || can(needs)) return true
		say(`${ROLE[person.value.r]}s cannot open “${to.meta.title}”.`, null, true)
		return '/home'
	})
	// Blocked while the app is open, by an admin in another window.
	watch(paused, (why) => { if (why && isUser(router.currentRoute.value.path)) router.replace('/paused') })
}
export const seeAs = (p) => { seeing.id = p.id; go('/home') }
export const stopSeeing = async () => { const on = seeing.id; seeing.id = ''; if (on) await go('/team') }
