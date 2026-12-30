// What the bell on the home page tells: made from the posts, their numbers, drafts and accounts, newest first. Which ones were seen is kept.
import { computed } from 'vue'
import { networks } from './accounts'
import { drafts } from './drafts'
import { best, num, stat, totals } from './insights'
import { addDays, brandOf, clock, dateOf, db, fresh, posts, statusOf, today, whenOf } from './store'

export const notices = computed(() => {
	const now = +clock.now
	const list = networks.value.filter((x) => x.again).map((x) => ({ id: 'in-' + x.n, at: now, icon: 'accounts', bad: true, text: `Sign in to ${x.name} again`, note: 'Posts cannot go out there until you do', to: '/accounts' }))
	for (const p of posts.value) {
		const at = p.day ? +dateOf(p.day, p.time) : now
		const s = statusOf(p)
		if (s === 'err') list.push({ id: 'err-' + p.id, at, icon: 'warn', bad: true, text: `“${p.title}” did not go out`, note: Object.values(p.results ?? {}).find((r) => r.message)?.message ?? 'Open it to try again', to: `/results/post?id=${p.id}`, d: p.design })
		if (s === 'done' && now - at < 4 * 864e5) list.push({ id: 'done-' + p.id, at, icon: 'check', text: `“${p.title}” is posted`, note: p.stats ? `${num(stat(p, 5))} interactions so far` : 'See how it does', to: `/results/post?id=${p.id}`, d: p.design })
		if (s === 'sched' && at - now < 864e5) list.push({ id: 'soon-' + p.id, at: now, icon: 'clock', text: `“${p.title}” goes out soon`, note: whenOf(p), to: `/calendar?post=${p.id}`, phone: `/results/post?id=${p.id}&day=${p.day}`, d: p.design })
	}
	for (const p of drafts.value) if (p.day && p.day <= addDays(today.value, 2)) list.push({ id: 'draft-' + p.id + p.day, at: now, icon: 'pen', text: `“${p.title}” is still a draft`, note: p.day < today.value ? 'Its planned day is over' : `Planned for ${whenOf(p)}`, to: '/drafts', d: p.design })
	const top = best.value[0], sum = totals()[5]
	if (top) list.push({ id: 'top-' + top.id, at: now - 1, icon: 'results', text: `“${top.title}” is your best post`, note: `${num(stat(top, 5))} interactions in the last 30 days`, to: `/results/post?id=${top.id}`, d: top.design })
	if (sum.change) list.push({ id: `sum-${today.value.slice(0, 7)}-${sum.change > 0}`, at: now - 2, icon: 'results', text: `Interactions are ${sum.change > 0 ? 'up' : 'down'} ${Math.abs(sum.change)}%`, note: 'Compared with the 30 days before', to: '/results' })
	// Comments share one line, at the end.
	if (fresh.value.length) list.push({ id: 'say', at: 0, icon: 'comments', text: `${fresh.value.length} comment${fresh.value.length === 1 ? '' : 's'} to answer`, note: 'Open them when you have time', to: '/comments' })
	return list.sort((a, b) => !!b.bad - !!a.bad || b.at - a.at)
})
const key = () => 'seen-' + brandOf().id
export const isSeen = (x) => !!db.screens[key()]?.includes(x.id)
export const unseen = computed(() => notices.value.filter((x) => !isSeen(x)).length)
/** Only what still exists is kept, so the list never grows. */
export const seeAll = () => { db.screens[key()] = notices.value.map((x) => x.id) }
