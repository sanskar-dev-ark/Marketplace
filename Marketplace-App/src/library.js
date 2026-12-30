// The template library on the Marketplace API: what the admin makes and publishes, and what users find under "Create".
import { computed, reactive } from 'vue'
import { oops, say } from './actions'
import { admin, all, user } from './api'
import { ask } from './confirm'
import { fromKit, showKit } from './design'
import { toAddress } from './images'
import { SAMPLE } from './sheet'
import { brandOf, copy, db } from './store'

/** An address of the API, as this page reaches it. */
export const near = (url) => { try { const at = new URL(url, location.href); return at.pathname + at.search } catch { return '' } }
const picsOf = (all) => Object.fromEntries(Object.entries(all ?? {}).map(([src, url]) => [src, near(url)]))
/** A design as the API gives it, with the addresses of its pictures. `texts` is only a second list of its words. */
export function kitOf(design, pictures, before) { const { texts, ...rest } = design; void texts; return { ...rest, pics: { ...before, ...picsOf(pictures) } } }
/** The same without what only this page needs, for sending. */
export const plainKit = ({ pics, ...design }) => { void pics; return copy(design) }

/* ---------- the admin's side ---------- */
export const lib = reactive({ ready: false, busy: false, error: '', items: [], audiences: [] })
const shape = (t) => ({ id: t.id, name: t.name, type: t.type ?? '', note: t.description ?? '', aud: t.audience?.id ?? 0, live: t.published, at: Date.parse(t.updatedAt), version: t.version, kit: kitOf(t.design, t.pictures) })
let loading
/** What is known already stays on the page while it is brought up to date. */
export function loadLibrary() {
	if (loading) return loading
	lib.busy = true
	return (loading = Promise.all([all(admin, '/admin/templates'), admin.get('/admin/audiences')]).then(([items, audiences]) => {
		const going = new Set(gone)
		Object.assign(lib, { ready: true, error: '', items: items.filter((t) => !going.has(t.id)).map(shape), audiences })
	}).catch((error) => { lib.error = error.message }).finally(() => { lib.busy = false; loading = null }))
}
/** Puts what the API answered in the place of what was there. */
function take(t) { const now = shape(t), at = lib.items.findIndex((x) => x.id === now.id); if (at < 0) lib.items.unshift(now); else lib.items[at] = now; stale(); return now }
export const live = computed(() => lib.items.filter((t) => t.live))
export const unfinished = computed(() => lib.items.filter((t) => !t.live))
export const audienceOf = (id) => lib.audiences.find((a) => a.id === id)
export const forWhom = (id) => audienceOf(id)?.name ?? 'Everyone'
/** Kinds of template: the ones in use first, then the usual ones. */
const USUAL = ['Event', 'Offer', 'Opening hours', 'Greeting', 'Announcement', 'Tip', 'Hiring']
export const kinds = computed(() => [...new Set([...lib.items.map((t) => t.type).filter(Boolean), ...USUAL])])
export const used = computed(() => [...new Set(lib.items.map((t) => t.type).filter(Boolean))])

export async function saveTemplate(id, body) { return take(await (id ? admin.patch('/admin/templates/' + id, body) : admin.post('/admin/templates', body))) }
export async function show(t, on, quiet) {
	const was = t.live
	t.live = on
	try {
		await saveTemplate(t.id, { published: on, version: t.version })
		if (!quiet) say(on ? `“${t.name}” is live for users` : `“${t.name}” is withdrawn`, { label: 'Undo', go: () => { const now = lib.items.find((x) => x.id === t.id); if (now) show(now, !on, true) } })
	} catch (error) { t.live = was; oops(error); if (error.code === 'conflict') loadLibrary() }
}
export async function move(t, aud) { try { await saveTemplate(t.id, { audienceId: aud, version: t.version }); say(`“${t.name}” is now for ${aud ? forWhom(aud) : 'everyone'}`) } catch (error) { oops(error); if (error.code === 'conflict') loadLibrary() } }
export async function twin(t) { try { const made = await saveTemplate(0, { name: `${t.name.slice(0, 74)} copy`, type: t.type, description: t.note, audienceId: t.aud, design: plainKit(t.kit), published: false }); say('Copied as a draft'); return made } catch (error) { oops(error) } }
const gone = new Set()
/** A live template asks first. After that it can be undone until the message is gone, and only then leaves the server. */
export async function drop(t) {
	if (t.live && (await ask({ tone: 'out', icon: 'trash', title: 'Delete this template?', post: { design: showKit(t.kit), title: t.name }, text: 'It is live now. Users will no longer find it, and posts already made from it stay as they are.', buttons: [{ id: 'yes', label: 'Delete', icon: 'trash' }] })) !== 'yes') return false
	const at = lib.items.findIndex((x) => x.id === t.id)
	if (at < 0) return false
	const [kept] = lib.items.splice(at, 1)
	gone.add(t.id)
	const later = setTimeout(async () => { try { await admin.remove('/admin/templates/' + t.id); stale() } catch (error) { if (error.code !== 'not_found') { lib.items.splice(Math.min(at, lib.items.length), 0, kept); oops(error) } } finally { gone.delete(t.id) } }, 7200)
	say(`“${t.name}” is deleted`, { label: 'Undo', go: () => { clearTimeout(later); gone.delete(t.id); lib.items.splice(Math.min(at, lib.items.length), 0, kept) } })
	return true
}

export async function saveAudience(a) {
	const body = { name: a.name.trim(), description: a.description.trim(), guidance: a.guidance.trim() }
	const saved = await (a.id ? admin.patch('/admin/audiences/' + a.id, body) : admin.post('/admin/audiences', body))
	const known = audienceOf(saved.id)
	if (known) Object.assign(known, saved); else lib.audiences.push({ templates: 0, ...saved })
	lib.audiences.sort((x, y) => x.name.localeCompare(y.name))
	return saved
}
export const insideOf = (id) => lib.items.filter((t) => t.aud === id)
export async function dropAudience(a) {
	const n = insideOf(a.id).length
	if (n) { say(`${n} template${n === 1 ? ' is' : 's are'} still for ${a.name}. Move ${n === 1 ? 'it' : 'them'} first.`, null, true); return false }
	if ((await ask({ tone: 'out', icon: 'trash', title: `Delete ${a.name}?`, text: 'Its notes for the AI are deleted with it. This cannot be undone.', buttons: [{ id: 'yes', label: 'Delete', icon: 'trash' }] })) !== 'yes') return false
	try { await admin.remove('/admin/audiences/' + a.id); lib.audiences = lib.audiences.filter((x) => x.id !== a.id); say(`${a.name} is deleted`); return true } catch (error) { oops(error); return false }
}
/** What would make the library better, from what is really in it. */
export const advice = computed(() => {
	if (!lib.ready) return []
	const out = [], bare = lib.audiences.filter((a) => !a.guidance?.trim()), empty = lib.audiences.filter((a) => !insideOf(a.id).length), odd = lib.items.filter((t) => !t.type), old = unfinished.value.filter((t) => Date.now() - t.at > 14 * 864e5)
	if (!lib.audiences.length) out.push({ id: 'aud', icon: 'team', tone: 'c', title: 'Add your first audience', note: 'Tell the AI who your users are and how to speak to them', to: '/admin/audiences?new=1', go: 'Add' })
	for (const a of bare.slice(0, 2)) out.push({ id: 'g' + a.id, icon: 'pen', tone: 'b', title: `Say how to speak to ${a.name}`, note: 'The AI has no notes for them yet', to: `/admin/audiences?id=${a.id}`, go: 'Write' })
	for (const a of empty.slice(0, 2)) out.push({ id: 'e' + a.id, icon: 'wand', tone: 'a', title: `Nothing for ${a.name} yet`, note: 'Design a first template for them', to: `/admin/new?aud=${a.id}`, go: 'Design' })
	if (odd.length) out.push({ id: 'type', icon: 'tag', tone: 'd', title: `${odd.length} template${odd.length === 1 ? ' has' : 's have'} no kind`, note: 'Users filter by kind, such as Offer', to: `/admin/template?id=${odd[0].id}`, go: 'Add' })
	if (old.length) out.push({ id: 'old', icon: 'clock', tone: 'b', title: `${old.length} draft${old.length === 1 ? '' : 's'} older than two weeks`, note: 'Finish or delete them', to: '/admin/templates?show=draft', go: 'See' })
	return out
})

/* ---------- whose colours the admin sees templates in ---------- */
export const looks = computed(() => [SAMPLE, ...db.brands])
export const look = computed(() => looks.value.find((b) => b.id === db.screens.look) ?? SAMPLE)
export const wear = (id) => { db.screens.look = id }

/* ---------- the user's side ---------- */
export const shelf = reactive({ items: [], at: 0 })
const stale = () => { shelf.at = 0 }
const GROUP = [[/event|camp|class|open day/i, 'new'], [/offer|sale|discount/i, 'offer'], [/hour|holiday/i, 'hours'], [/hiring|team|communit|job/i, 'team']]
/** The published templates. If the API cannot be reached, the ones that are built into the app are still there. */
export async function loadShelf() {
	if (Date.now() - shelf.at < 20_000) return
	shelf.at = Date.now()
	try { shelf.items = (await all(user, '/templates')).map((t) => { const x = shape(t); return { id: 'api-' + x.id, name: x.name, type: x.type, group: GROUP.find(([is]) => is.test(x.type))?.[1] ?? '', d: { ...showKit(x.kit) } } }) } catch { shelf.at = 0 }
}
/** A post's design from one of them. Its pictures come along as text, so the finished picture can be made here. */
export async function useTemplate(t) {
	const pics = Object.fromEntries(await Promise.all(Object.entries(t.d.kit.pics).map(async ([src, url]) => { const answer = await fetch(url); if (!answer.ok) throw new Error('The picture of this template could not be loaded. Please try again.'); return [src, await toAddress(await answer.blob())] })))
	return fromKit({ ...copy(t.d.kit), pics }, brandOf())
}
