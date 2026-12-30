// Going from page to page on a phone: tabs lie side by side, a page opened from another comes in from the right, and a post's
// picture grows into the page about it. Browsers without view transitions simply show the next page.
import { defineAsyncComponent, markRaw, nextTick } from 'vue'
import { calm } from './gesture'
import { can } from './store'

const files = import.meta.glob('./screens/*.vue')
const later = {}, ready = {}
const load = (name) => files[`./screens/${name}.vue`]().then((m) => (ready[name] = markRaw(m.default)))
/** A screen by its name; one that is loaded already is there at once. */
export const screenOf = (name) => name && (ready[name] ?? (later[name] ??= defineAsyncComponent(() => load(name))))

export const small = window.matchMedia('(max-width: 860px)')
/** The bars at the bottom: one for users, one for the admin. A tab stays lit on the pages in `holds`. */
const BARS = [
	[{ to: '/home', icon: 'home', label: 'Home' }, { to: '/calendar', icon: 'calendar', label: 'Calendar', holds: ['/drafts'] }, { to: '/new', make: true, label: 'Create' }, { to: '/results', icon: 'results', label: 'Insights', holds: ['/comments'] }, { to: '/menu', icon: 'profile', label: 'Profile', holds: ['/accounts', '/brands', '/team', '/plan'] }],
	[{ to: '/admin', icon: 'home', label: 'Overview', only: true }, { to: '/admin/templates', icon: 'templates', label: 'Templates', holds: ['/admin/template'] }, { to: '/admin/new', make: true, label: 'Design' }, { to: '/admin/audiences', icon: 'audience', label: 'Audiences' }, { to: '/admin/more', icon: 'profile', label: 'More', holds: ['/admin/users', '/admin/apps', '/admin/plans', '/admin/brands', '/admin/settings'] }]
]
/** Those who may not make posts have no Create tab. */
export const barOf = (path) => BARS[+path.startsWith('/admin')].filter((tab) => tab.to !== '/new' || can('create'))
export const tabsOf = (path) => barOf(path).map((tab) => tab.to)
const DEEP = { '/': 0, '/admin/template': 5, '/login': 1, '/signup': 1, '/open': 1, '/paused': 2, '/results/post': 5, '/comments/reply': 5, '/post/publish': 5, '/brands/kit': 5, '/brands/new': 5, '/team/invite': 5 }
const depth = (path) => (tabsOf(path).includes(path) ? 3 : DEEP[path] ?? 4)
const way = (to, from) => {
	const tabs = tabsOf(to), a = tabs.indexOf(from), b = tabs.indexOf(to)
	if (a >= 0 && b >= 0) return b > a ? 'right' : 'left'
	return depth(to) < depth(from) ? 'out' : 'in'
}

let pressed = null // the picture of the post that was pressed
export const press = (el) => { pressed = el?.querySelector?.('[data-art]') ?? null }
const inView = (el) => { const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }

let own = false // the browser already showed the way back, as Safari does for a swipe from the edge
addEventListener('popstate', (e) => { own = !!e.hasUAVisualTransition }, { capture: true })

export function travels(router) {
	let shown = null
	router.beforeResolve(async (to, from) => {
		const name = (small.matches && to.meta.phone) || to.meta.web
		const skip = own
		own = false
		if (to.path === from.path) return
		if (name) await load(name).catch(() => {}) // if it fails, the page itself says so
		if (!from.matched.length || skip || !small.matches || !to.meta.phone || !document.startViewTransition || document.hidden || calm()) { pressed = null; return }
		const root = document.documentElement
		const first = pressed?.isConnected ? pressed : document.querySelector('[data-art].lead')
		pressed = null
		const id = first && inView(first) ? first.dataset.art : ''
		let second
		if (id) first.style.viewTransitionName = 'art'
		root.dataset.move = way(to.path, from.path)
		await new Promise((carryOn) => {
			const trip = document.startViewTransition(async () => {
				const drawn = new Promise((done) => { shown = done })
				carryOn()
				await Promise.race([drawn, new Promise((done) => setTimeout(done, 900))])
				if (!id) return
				first.style.viewTransitionName = ''
				second = [...document.querySelectorAll(`[data-art="${CSS.escape(id)}"]`)].find(inView)
				if (second) { second.style.viewTransitionName = 'art'; root.dataset.move = 'art' }
			})
			trip.ready.catch(() => {})
			trip.updateCallbackDone.catch(() => {})
			trip.finished.catch(() => {}).then(() => { if (second) second.style.viewTransitionName = ''; if (first) first.style.viewTransitionName = ''; delete root.dataset.move })
		})
	})
	const arrived = () => nextTick().then(() => { shown?.(); shown = null })
	router.afterEach(arrived)
	router.onError(arrived)
}
