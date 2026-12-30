// Drafts: posts that are kept but not sent. They can be edited, given a day, scheduled or posted from the drafts page and the calendar.
import { computed, reactive } from 'vue'
import { idsFor, loadOnce, netsOf, usual } from './accounts'
import { editPost, freeDay, isAccount, lookSoon, oops, problem, say, sentText } from './actions'
import { wish } from './calendar'
import { sure } from './confirm'
import { room } from './plans'
import { go } from './router'
import { ago, copy, dateOf, db, newId, posts, shortDay, clockTime, today, whenOf } from './store'
import { savePost } from './sync'

export const drafts = computed(() => posts.value.filter((p) => p.status === 'draft').sort((a, b) => (b.edited ?? 0) - (a.edited ?? 0)))
export const noteOf = (p) => [p.day && `Planned for ${shortDay(p.day)}${p.time ? ', ' + clockTime(p.time) : ''}`, p.edited && `edited ${/min|hour/.test(ago(p.edited)) ? ago(p.edited) + ' ago' : ago(p.edited).toLowerCase()}`].filter(Boolean).join(', ').replace(/^e/, 'E') || 'No day yet'

/* The box that gives a draft its day, time and accounts. Opened from a day of the calendar, it first asks which draft. */
export const plan = reactive({ open: false, id: '', day: '', time: '', to: [], from: '', busy: '' })
export const planned = computed(() => db.posts.find((p) => p.id === plan.id))
export function planDraft(post, day = '') {
	loadOnce()
	const later = post.day && post.day >= today.value ? post.day : ''
	let to = day || later || freeDay()
	let time = post.time || '09:00'
	// Today, and the usual time is over: the next full hour.
	if (dateOf(to, time) <= Date.now()) { const h = new Date().getHours() + 1; if (to === today.value && h < 24) time = `${String(h).padStart(2, '0')}:00`; else if (to <= today.value) { to = freeDay(); time = '09:00' } }
	Object.assign(plan, { open: true, id: post.id, day: to, time, to: post.to?.length ? [...post.to] : post.nets.length ? idsFor(post.nets) : [...usual.value], busy: '' })
}
/** "+" on a day: a new post at once, or a choice when there are drafts waiting. */
export function addTo(day) {
	if (!drafts.value.length) { wish(day); return go('/new') }
	Object.assign(plan, { open: true, id: '', day, from: day, busy: '' })
}
export const shut = () => Object.assign(plan, { open: false, id: '', from: '' })
export const newOn = () => { wish(plan.day); shut(); go('/new') }
export const planWrong = (when = 'later') => (planned.value ? problem({ to: plan.to, when, day: plan.day, time: plan.time, caption: planned.value.caption }) : '')
/** Opens the draft in the editor with the day and accounts chosen here. */
export function editFirst() { const p = planned.value; const { day, time, to } = plan; shut(); editPost(p); Object.assign(db.draft, { day, time, to: [...to], nets: netsOf(to), when: 'later', planned: true }) }

export async function sendDraft(action) {
	const post = planned.value
	if (!post || plan.busy) return
	const wrong = planWrong(action === 'now' ? 'now' : 'later')
	if (wrong) return say(wrong, isAccount(wrong) ? { label: 'Accounts', go: () => { shut(); go('/accounts') } } : null, true)
	if (!(await room('posts', { month: (action === 'now' ? today.value : plan.day).slice(0, 7), except: post.id }))) return
	if (!(await sure({ design: post.design, title: post.title, to: plan.to, nets: netsOf(plan.to), when: action === 'now' ? '' : whenOf(plan) })) || planned.value !== post) return
	plan.busy = action
	const was = { day: post.day, time: post.time, nets: [...post.nets], to: post.to ? [...post.to] : null }
	const trial = { ...copy(post), day: plan.day, time: plan.time, to: [...plan.to], nets: netsOf(plan.to), sample: false }
	try {
		await savePost(trial, action)
		Object.assign(post, trial)
		// The editor may still hold this draft; it must not bring the old version back.
		if (db.draft?.id === post.id) db.draft = null
		lookSoon()
		shut()
		say(sentText(post, action, whenOf(post)), action === 'now' ? { label: 'Calendar', go: () => go('/calendar') } : { label: 'Undo', go: () => savePost(post, 'draft').then(() => { Object.assign(post, was); say('Back to a draft') }).catch(oops) })
	} catch (error) { oops(error) } finally { plan.busy = '' }
}
/** A copy to work on, next to the first one. */
export async function twin(post) {
	db.posts.push({ ...copy(post), id: newId(), remote: 0, media: 0, results: {}, title: `${post.title} (copy)`.slice(0, 60), status: 'draft', sample: false, edited: Date.now() })
	const made = db.posts.at(-1)
	say('Draft copied')
	await savePost(made, 'draft').catch(() => {})
}
