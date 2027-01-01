// The post editor's work on `db.draft`, shared by the web page and the two phone pages.
import { computed, reactive, watch } from 'vue'
import { idsFor, loadOnce, netsOf, usual } from './accounts'
import { finish, freeDay, isAccount, oops, problem, say, sentText, settled } from './actions'
import { ask as question, leaving, sure } from './confirm'
import { fitted, template, titleOf } from './design'
import { wanted } from './calendar'
import { room } from './plans'
import { go, router } from './router'
import { brandOf, captionOf, copy, db, edit, today, whenOf } from './store'
import { savePost } from './sync'

export const d = computed(() => db.draft?.design)
export const draft = computed(() => db.draft)
export const ui = reactive({ busy: '', done: null, see: 'ig' })
// Undo is kept in memory only: with photos in it, it would be large.
const history = reactive({ of: '', past: [], next: [], last: '' })
export const canUndo = computed(() => history.past.length > 0)
export const canRedo = computed(() => history.next.length > 0)

export function openEditor() {
	loadOnce()
	if (!db.draft) { go('/new'); return }
	if (history.of !== db.draft.key) { Object.assign(history, { of: db.draft.key, past: [], next: [], last: '' }); Object.assign(ui, { done: null, busy: '' }) }
	if (!db.draft.day || db.draft.day < today.value) Object.assign(db.draft, { planned: !!wanted.day, day: wanted.day || freeDay(), time: db.draft.time || '07:30' })
	wanted.day = ''
	if (!db.draft.time) db.draft.time = '07:30'
	// A post from before accounts could be chosen gets the accounts of its networks, once those are known.
	watch(usual, (ids) => { if (db.draft && !db.draft.to && ids.length) { const to = db.draft.nets ? idsFor(db.draft.nets) : [...ids]; Object.assign(db.draft, { to, nets: netsOf(to) }) } }, { immediate: true })
}
/** A caption nobody has written yet says what the design says. */
const follow = () => { if (db.draft.auto) db.draft.caption = captionOf(d.value) }
/** Changes the design. Typing and sliding count as one step for Undo. */
export function change(o, step = '', quiet = false) {
	if (quiet) { Object.assign(d.value, o); return true } // measures only: nothing to undo or save
	if (locked(o)) return false
	const keys = step || Object.keys(o).join()
	if (keys !== history.last || !(step || /^(h|sub|t|bg|tx|ac|fz|pz|bg,tx,ac)$/.test(keys))) { history.past.push(copy(d.value)); if (history.past.length > 40) history.past.shift() }
	Object.assign(history, { last: keys, next: [] })
	Object.assign(d.value, fitted(d.value, o))
	db.draft.dirty = true
	follow()
	ui.done = null
	settled()
	return true
}
/** Parts that the admin of the template has locked. */
export const may = (part) => d.value?.can?.[part] !== false
const locked = (o) => (('bg' in o || 'tx' in o || 'ac' in o) && !may('col')) || (('h' in o || 'sub' in o || 't' in o || 'fz' in o || Object.keys(o).join() === 'ft') && !may('txt')) || (('pic' in o || 'pz' in o) && !may('pic')) || (('al' in o || 'ra' in o || ('ly' in o && !('pic' in o))) && !may('lay'))
export function put(o) { Object.assign(db.draft, o, { dirty: true, ...(('day' in o || 'time' in o) && { planned: true }), ...('caption' in o && { auto: false }) }); ui.done = null; settled() }
export function undo() { if (!canUndo.value) return; history.next.push(copy(d.value)); db.draft.design = history.past.pop(); db.draft.dirty = true; follow(); history.last = ''; ui.done = null; settled() }
export function redo() { if (!canRedo.value) return; history.past.push(copy(d.value)); db.draft.design = history.next.pop(); db.draft.dirty = true; follow(); history.last = ''; ui.done = null; settled() }

/** The work on one design, wherever it is: a post, or a clip of a video. `d` is the design and `change` changes it. */
export function desk({ d, change, may }) {
	const original = computed(() => d.value.base ?? template(d.value.tpl)?.colors ?? null)
	const setColors = ([bg, tx, ac]) => change({ bg, tx, ac })
	/** Puts a photo or a drawing in the place of the picture. Only the layouts that draw the picture themselves have such a place. */
	const swap = (ph, pic = 'photo') => change(pic === 'photo' ? { pic, ph } : { pic })
	const slot = (drawing) => { const { art, kit } = d.value; return art === 'kit' ? !drawing && (kit.background.type === 'picture' || kit.elements.some((e) => e.type === 'picture')) : !art }
	/** Adds a text (`x`) or a picture (`m`) and gives its id. `more` is changed on other pieces in the same step. */
	function add(kind, o, more = {}) {
		const e = d.value.e ?? {}, n = Math.max(0, ...Object.keys(e).map((id) => +(new RegExp(`^${kind}(\\d+)$`).exec(id)?.[1] ?? 0))) + 1
		return change({ e: { ...e, ...more, [kind + n]: o } }) === false ? '' : kind + n
	}
	return { d, change, may, original, setColors, swap, slot, add }
}
export const post = desk({ d, change, may })
/** The post's video was changed in the video editor. */
export function setVideo(design, video) { Object.assign(db.draft, { design, video, dirty: true }); follow(); Object.assign(history, { past: [], next: [], last: '' }); ui.done = null }
/** The video editor still holds the video that this post was made from. */
export const canCut = computed(() => !!db.draft?.video?.film && db.draft.video.film === db.video?.key)

/* ---------- the caption ---------- */
const tagsOf = (text) => (text.match(/(^|\s)#[^\s#]+/g) ?? []).map((x) => x.trim()).join(' ') || '#' + brandOf().name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const caption = (body, tags) => put({ caption: `${body.trim()}\n\n${tags}`.slice(0, 500) })
let turn = 0
/** Writes the caption again, from what the design says. */
export function rewrite() {
	const { h = '', sub = '' } = d.value, name = brandOf().name
	const line = [h, sub].filter(Boolean).join('. ')
	if (!line) return say('Write a headline on the design first.')
	const { caption: was, auto } = db.draft, of = db.draft.key
	const WAYS = [`${line}. Come and join us at ${name}.`, `Save the date: ${line}. Tell a friend and come together.`, `${h}${sub ? ` (${sub.toLowerCase()})` : ''} is nearly here. See you at ${name}!`]
	caption(WAYS[turn++ % WAYS.length], tagsOf(was))
	say('Caption rewritten', { label: 'Undo', go: () => { if (db.draft?.key === of) Object.assign(db.draft, { caption: was, auto }) } })
}

/* ---------- sending it ---------- */
export const wrong = computed(() => (db.draft ? problem(db.draft) : ''))
export const action = computed(() => (db.draft?.when === 'now' ? 'now' : 'schedule'))
export const sum = computed(() => { const n = db.draft?.to?.length ?? 0; return wrong.value || `${n} account${n === 1 ? '' : 's'}, ${action.value === 'now' ? 'now' : whenOf(db.draft)}` })
export const toggle = (id) => { const has = db.draft.to ?? [], to = has.includes(id) ? has.filter((x) => x !== id) : [...has, id]; put({ to, nets: netsOf(to) }) }

export async function send(how = action.value) {
	if (ui.busy) return
	if (how !== 'draft' && wrong.value) return say(wrong.value, isAccount(wrong.value) ? { label: 'Accounts', go: () => go('/accounts') } : null, true)
	if (how !== 'draft') { const free = await room('posts', { month: (how === 'now' ? today.value : db.draft.day).slice(0, 7), except: db.draft.id, draft: true }); if (free === 'draft') return send('draft'); if (!free) return }
	if (how !== 'draft' && !(await sure({ design: copy(d.value), title: titleOf(d.value) || 'Post', nets: db.draft.nets, to: db.draft.to, when: how === 'now' ? '' : whenOf(db.draft) }))) return
	if (how !== 'draft' && wrong.value) return say(wrong.value, null, true) // the time may have passed meanwhile
	ui.busy = how
	const known = kind.value === 'draft'
	try {
		const post = await finish(how)
		if (how === 'draft') { ui.done = null; say(known ? 'Draft updated' : 'Draft saved', { label: 'All drafts', go: () => go('/drafts') }) } else ui.done = { how, id: post.id, text: sentText(post, how, whenOf(post)) }
	} catch (error) { say(error.message, null, true) } finally { ui.busy = '' }
}
/** What is open: a new post, a draft, or a post that is already scheduled. */
export const kind = computed(() => { const p = db.posts.find((x) => x.id === db.draft?.id); return p?.status === 'draft' ? 'draft' : p?.status === 'sched' ? 'sched' : 'new' })
export const title = computed(() => ({ new: 'New post', draft: 'Edit draft', sched: 'Edit post' })[kind.value])
export const keep = computed(() => (ui.busy === 'draft' ? 'Saving…' : { new: 'Save draft', draft: 'Update draft', sched: 'Back to draft' }[kind.value]))
export const state = computed(() => (ui.done ? '' : kind.value === 'new' ? 'Not saved yet' : db.draft?.dirty ? 'Unsaved changes' : kind.value === 'draft' ? 'Draft saved' : 'Scheduled'))
const inside = (path) => path === '/post' || path === '/post/publish'
const unsaved = () => !!db.draft?.dirty && !ui.busy
/* Leaving with unsaved work asks what to do with it. What was saved before is never deleted here. */
async function leave(to, from) {
	if (!inside(from.path) || inside(to.path) || !unsaved() || (to.path === '/video' && canCut.value)) return true
	const is = kind.value, bad = is === 'sched' && wrong.value, out = to.path === '/login'
	const answer = await question({
		tone: 'save', icon: 'pen',
		title: is === 'sched' && !bad ? 'Save your changes?' : is === 'draft' ? 'Update your draft?' : 'Save this post as a draft?',
		post: { design: copy(d.value), title: titleOf(d.value) || 'Post' },
		text: (is === 'new' ? 'It is not saved yet. If you delete it, it is gone.' : is === 'draft' ? 'If you delete your changes, the draft stays as you last saved it.' : bad ? `It cannot stay scheduled like this: ${bad.toLowerCase()}. As a draft it will not go out. If you delete your changes, it goes out as it was.` : `It stays scheduled for ${whenOf(db.draft)}. If you delete your changes, it goes out as it was.`) + (out ? ' You will then be logged out.' : ''),
		buttons: [{ id: is === 'sched' && !bad ? 'schedule' : 'draft', label: is === 'sched' && !bad ? 'Save changes' : is === 'draft' ? 'Update draft' : 'Save as draft', icon: 'check' }, { id: 'delete', label: is === 'new' ? 'Delete' : 'Delete changes', icon: 'trash', bad: true }]
	})
	if (!answer) return false
	const left = db.draft
	if (answer === 'delete') {
		db.draft = null
		say(is === 'new' ? 'Post deleted' : 'Changes deleted', out ? null : { label: 'Undo', go: () => { db.draft = left; go('/post') } })
		return true
	}
	ui.busy = answer
	try { const post = await finish(answer); say(answer === 'draft' ? `“${post.title}” is saved as a draft` : 'Changes saved', out || answer !== 'draft' ? null : { label: 'Continue', go: () => { if (db.draft !== left) edit(post); go('/post') } }); return true } catch (error) { oops(error); return false } finally { ui.busy = '' }
}
leave.busy = () => inside(router.currentRoute.value.path) && unsaved()
leaving.ask = leave
// Closing the tab: the browser asks in its own words.
addEventListener('beforeunload', (event) => { if (leave.busy()) event.preventDefault() })
// The app was closed in the middle of editing and is opened again on another page: the same question, where Cancel goes back to the post.
const first = router.afterEach((to) => {
	if (/^\/($|login|signup|admin|owner)/.test(to.path)) return // asked once the person is back in their own pages
	first()
	if (!inside(to.path) && unsaved()) leave(to, { path: '/post' }).then((left) => left || go('/post'))
})

/** Takes a scheduled post back to a draft. */
export async function unsend() {
	const post = db.posts.find((p) => p.id === ui.done?.id)
	if (!post) return
	try { await savePost(post, 'draft'); ui.done = null; say('Back to a draft') } catch (error) { oops(error) }
}
