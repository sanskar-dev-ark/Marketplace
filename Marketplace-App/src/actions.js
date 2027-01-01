// What people do with posts, from any screen. Posts that are on the server are changed there too.
import { reactive } from 'vue'
import { accountOf, NAMES, sending } from './accounts'
import { ask, leaving, sure } from './confirm'
import { titleOf } from './design'
import { room } from './plans'
import { go } from './router'
import { brandOf, clockTime, copy, dateOf, db, edit, isoDay, newId, posts, shortDay, statusOf, today } from './store'
import { lookSoon, removePost, retryPost, savePost } from './sync'
export { lookSoon }

export const toast = reactive({ text: '', bad: false, tone: 'good', act: null, n: 0 })
/** The colour of a message follows what it says. */
const toneOf = (text, bad) => (bad ? 'bad' : /delet|remov|hidden|withdrawn|cancelled|(^|\W)blocked/i.test(text) ? 'gone' : /already|not saved|for now|on this device only|moved back|back to a draft|trying|^\D*publishing/i.test(text) ? 'info' : /scheduled|moved to/i.test(text) ? 'plan' : 'good')
let timer
/** A short message at the bottom, with at most one thing to press. */
export function say(text, act = null, bad = false) {
	Object.assign(toast, { text, act, bad, tone: toneOf(text, bad), n: toast.n + 1 })
	clearTimeout(timer)
	timer = setTimeout(() => { toast.text = '' }, act || bad ? 7000 : 3500)
}
/** An offer to undo is over once something else was changed: it would undo that instead. */
export const settled = () => { if (toast.act?.label === 'Undo') toast.text = '' }
export const oops = (error) => say(error.message, null, true)

/** Gives a post another day or time. Goes back to the old one if the server refuses. */
export async function move(post, day, time = post.time) {
	const old = { day: post.day, time: post.time, status: post.status }
	if (day === old.day && time === old.time) return
	if (post.status === 'sched' && time && day.slice(0, 7) !== old.day.slice(0, 7) && !(await room('posts', { month: day.slice(0, 7), except: post.id }))) return
	if (statusOf(post) === 'sched' && dateOf(day, time) <= Date.now()) return say('Please choose a time that is still to come.', null, true)
	Object.assign(post, { day, time })
	if (post.status === 'sched' && !time) post.status = 'draft'
	try { if (post.remote) await savePost(post, post.status === 'sched' ? 'schedule' : 'draft') } catch (error) { Object.assign(post, old); return oops(error) }
	Object.assign(post, { day, time })
	say(day ? `Moved to ${shortDay(day)}${time ? ', ' + clockTime(time) : ''}` : 'Moved back', { label: 'Undo', go: () => move(post, old.day, old.time) })
}

export function remove(post) {
	const at = db.posts.indexOf(post)
	const kept = copy(post)
	let back = false
	db.posts.splice(at, 1)
	if (db.draft?.id === kept.id) db.draft = null
	if (kept.remote) {
		db.gone = [...(db.gone ?? []), kept.remote]
		setTimeout(() => { if (!back) Promise.resolve(removePost(kept)).catch(() => {}) }, 7200)
	}
	say(kept.status === 'draft' ? 'Draft deleted' : 'Post deleted', { label: 'Undo', go: () => { back = true; if (kept.remote) db.gone = db.gone.filter((id) => id !== kept.remote); db.posts.splice(at, 0, kept) } })
}

/** Leaves the app. With unsaved work open, the question about that work is the only one. */
export async function logOut() {
	if (!leaving.ask?.busy?.() && (await ask({ tone: 'out', icon: 'out', title: 'Log out?', text: 'You will need to log in again to come back. Your drafts and scheduled posts are kept.', buttons: [{ id: 'yes', label: 'Log out', icon: 'out' }] })) !== 'yes') return
	Object.assign(db, { from: '' })
	go('/login')
}
export function editPost(post) { edit(post); go('/post') }
export function again(post) { edit({ ...copy(post), id: '', nets: post.nets, to: post.to, day: '', time: '' }); go('/post') }
export async function retry(post) { if (!(await sure({ design: post.design, title: post.title, nets: post.nets, to: post.to }))) return; try { await retryPost(post); say('Trying again') ; lookSoon() } catch (error) { oops(error) } }

/** The next good moment: tomorrow or later, at half past seven, on a day that is still free. */
export function freeDay() {
	const d = dateOf(today.value)
	for (let i = 1; i < 30; i++) { d.setDate(d.getDate() + 1); if (!posts.value.some((p) => p.day === isoDay(d) && statusOf(p) !== 'draft')) break }
	return isoDay(d)
}
/** What stops this draft from going out, in words, or nothing. */
export function problem(d) {
	if (!d.to?.length) return 'Choose where to post'
	const off = d.to.map(accountOf).find((a) => !a.on)
	if (off) return off.gone ? `Connect ${NAMES[off.n]} first` : `Sign in to ${off.name} again first`
	if (d.when === 'later' && dateOf(d.day, d.time) <= Date.now()) return 'Choose a time that is still to come'
	if (!d.caption.trim()) return 'Write a caption first'
	if (d.caption.length > 500) return 'The caption is too long'
	return ''
}
/** Saves the editor's work: `action` is draft, schedule or now. */
export async function finish(action) {
	const d = db.draft
	const made = { title: titleOf(d.design) || d.caption.slice(0, 40) || 'Post', design: copy(d.design), video: d.video ?? null, caption: d.caption, nets: [...(d.nets ?? [])], to: d.to ? [...d.to] : null, day: d.day || today.value, time: d.time }
	// A draft has a day only when one was chosen.
	if (action === 'draft' && (!d.planned || d.when === 'now')) Object.assign(made, { day: '', time: '' })
	let post = db.posts.find((p) => p.id === d.id && ['sched', 'draft'].includes(p.status))
	if (action === 'draft') {
		if (post) Object.assign(post, made, { status: 'draft', sample: false, edited: Date.now() }); else { post = { id: newId(), brand: d.brand ?? brandOf().id, ...made, status: 'draft', edited: Date.now() }; db.posts.push(post); post = db.posts.at(-1) }
		Object.assign(d, { id: post.id, dirty: false })
		await savePost(post, 'draft').catch(() => {}) // kept on this device all the same
		return post
	}
	// Nothing changes here until the server has accepted it.
	const trial = { ...(post ? copy(post) : { id: newId(), brand: d.brand ?? brandOf().id }), ...made, status: 'draft', sample: false }
	await savePost(trial, action)
	if (post) Object.assign(post, trial); else db.posts.push(trial)
	Object.assign(d, { id: trial.id, dirty: false })
	lookSoon()
	return trial
}

/** Problems that are solved on the Accounts page. */
export const isAccount = (text) => /^(Connect|Sign in)/.test(text)
/** What to say once a post was sent or scheduled. */
export const sentText = (post, how, when) => (how !== 'now' ? `Scheduled for ${when}` : sending(post).length ? 'Publishing now' : 'Posted as a sample: nothing was sent')
