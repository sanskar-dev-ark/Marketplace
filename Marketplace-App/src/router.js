import { NavigationFailureType, createRouter, createWebHistory, isNavigationFailure } from 'vue-router'
import { leaving } from './confirm'
import { PAGES } from './routes'
import { travels } from './travel'

export const router = createRouter({
	history: createWebHistory(),
	routes: [
		...PAGES.map((page) => ({ path: page.path, component: { render: () => null }, meta: page })),
		{ path: '/:rest(.*)', redirect: '/' }
	]
})
router.beforeEach((to, from) => (to.path !== from.path && leaving.ask ? leaving.ask(to, from) : true))
travels(router)
router.afterEach((to) => { document.title = to.path === '/' ? 'Marketplace' : `${to.meta.title} · Marketplace` })
/** Opens a page from code, the way a link would. Says whether it was opened: the person may choose to stay. */
export const go = (to) => router.push(to).then((failed) => { const stayed = isNavigationFailure(failed, NavigationFailureType.aborted | NavigationFailureType.cancelled); if (!stayed) window.scrollTo(0, 0); return !stayed })
