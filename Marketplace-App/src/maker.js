// The admin's desk: designs a template with the API's AI or by hand, edits it element by element, and saves or publishes it.
import { computed, onBeforeUnmount, reactive, watch } from 'vue'
import { oops, say } from './actions'
import { admin } from './api'
import { ask, leaving } from './confirm'
import { showKit } from './design'
import { readPicture, toBlob } from './images'
import { forWhom, kitOf, lib, loadLibrary, near, plainKit, saveTemplate } from './library'
import { go } from './router'
import { MOST, ROLES, SIDE, blank, freshText } from './sheet'
import { copy, db } from './store'

/* ---------- designing from a description ---------- */
export const IDEAS = [['Event', 'An open day this month. The date is easy to see'], ['Offer', 'A bring-a-friend offer, bold and cheerful'], ['Opening hours', 'Holiday opening hours, calm and easy to read'], ['Greeting', 'Warm New Year wishes from the whole team'], ['Hiring', 'We are hiring. Friendly, with a clear button']]
export const STYLES = [['', 'Any style'], ['clean and minimal, plenty of space', 'Minimal'], ['bold, very large headline, strong colour', 'Bold'], ['warm and friendly, soft shapes', 'Friendly'], ['elegant and quiet', 'Elegant']]
export const wish = reactive({ text: '', type: '', aud: 0, style: '', many: 3, pic: false, busy: false, error: '', made: null })
let round = 0
export async function design() {
	if (!wish.text.trim()) { wish.error = 'Say what the template is for first'; return }
	const mine = ++round, { aud, type } = wish
	Object.assign(wish, { busy: true, error: '', made: null })
	try {
		const { options } = await admin.post('/admin/ai/generate', { brief: wish.text.trim(), type, style: wish.style, count: wish.many, wantPicture: wish.pic, ...(aud && { audienceId: aud }) })
		if (mine !== round) return
		wish.made = options.map((o, i) => ({ key: `${mine}-${i}`, name: o.name, note: o.description ?? '', type: type || o.type || '', aud, kit: kitOf(o.design, {}), prompt: o.picturePrompt ?? '', painting: false }))
		if (wish.pic) for (const one of wish.made) if (one.prompt) paintFor(one)
	} catch (error) { if (mine === round) wish.error = error.message } finally { if (mine === round) wish.busy = false }
}
async function paintFor(one) {
	one.painting = true
	try { const made = await admin.post('/admin/ai/picture', { design: plainKit(one.kit), subject: one.prompt, topic: wish.text.trim(), ...(one.aud && { audienceId: one.aud }) }); one.kit = kitOf(made.design, made.pictures) } catch (error) { oops(error) } finally { one.painting = false }
}
export const stop = () => { round++; wish.busy = false }

/* ---------- the template that is open ---------- */
const EMPTY = { id: 0, version: '', name: '', type: '', note: '', aud: 0, live: false, kit: null }
export const desk = reactive({ ...EMPTY, sel: '', tab: '', busy: '', ask: '', said: '', prompt: '', missing: '' })
const past = reactive([]), next = reactive([])
const mark = reactive({ saved: '' }) // what the server has, to know whether there is unsaved work
let last = ''
// Read straight from the desk: a copy would not be noticed when it changes.
const what = () => JSON.stringify([desk.name, desk.type, desk.note, desk.aud, desk.kit], (k, v) => (k === 'pics' ? undefined : v))
export const dirty = computed(() => !!desk.kit && what() !== mark.saved)
const settle = () => { mark.saved = what() }
export const canUndo = computed(() => past.length > 0)
export const canRedo = computed(() => next.length > 0)

function put(t, isSaved) {
	Object.assign(desk, { ...EMPTY, ...copy(t), sel: '', tab: '', busy: '', ask: '', said: '', missing: '' })
	past.length = next.length = 0
	last = ''
	if (isSaved) settle(); else mark.saved = ''
}
let fresh = null
/** Opens a design that is not saved yet: one of the AI's, a copy, or an empty sheet. */
export function start(t) { fresh = { ...EMPTY, prompt: '', ...copy(t) }; go('/admin/template') }
export const startBlank = (aud = 0) => start({ kit: blank(), aud })
export async function startPhoto(event, aud = 0) {
	const file = event.target.files[0]
	event.target.value = ''
	if (!file) return
	try {
		const { src, url } = await send(file), kit = blank()
		kit.background = { type: 'picture', src, color: 'night', color2: 'secondary', angle: 45, scrim: 0.8 }
		kit.pics = { [src]: near(url) }
		Object.assign(kit.elements[0], { y: 560, h: 270, color: 'white' })
		start({ kit, aud })
	} catch (error) { oops(error) }
}
/** For the page: finds the template of the address, or the new one that is waiting. Says so when there is none. */
export async function openDesk(id) {
	if (id) {
		if (!lib.ready) { desk.kit = null; await loadLibrary() }
		const t = lib.items.find((x) => x.id === +id)
		if (t) { put(t, true); return }
		desk.kit = null
		desk.missing = lib.error || 'This template was not found. It may have been deleted.'
		return
	}
	if (!lib.ready) loadLibrary()
	if (fresh) { put(fresh); fresh = null } else if (db.screens.desk?.kit) put(db.screens.desk); else if (!desk.kit || desk.id) { desk.kit = null; go('/admin/new') }
}
// A new template that is not saved yet is still there after the page is loaded again.
let keeping
watch(() => [desk.kit, desk.name, desk.type, desk.note, desk.aud], () => {
	clearTimeout(keeping)
	keeping = setTimeout(() => { if (desk.kit && !desk.id) db.screens.desk = copy({ kit: desk.kit, name: desk.name, type: desk.type, note: desk.note, aud: desk.aud, prompt: desk.prompt }) }, 500)
}, { deep: true })
const forget = () => { clearTimeout(keeping); db.screens.desk = null }

/* ---------- changing it ---------- */
/** Changes the design. Steps with the same name count as one for Undo. */
export function edit(work, step = '') {
	if (!step || step !== last) { past.push(copy(desk.kit)); if (past.length > 60) past.shift() }
	last = step
	next.length = 0
	work(desk.kit)
	desk.said = ''
}
const jump = (from, to) => { if (!from.length) return; to.push(copy(desk.kit)); desk.kit = from.pop(); last = ''; if (!desk.kit.elements.some((e) => e.id === desk.sel) && desk.sel !== 'bg') desk.sel = '' }
export const undo = () => jump(past, next)
export const redo = () => jump(next, past)
export const chosen = computed(() => desk.kit?.elements.find((e) => e.id === desk.sel) ?? null)
export const pick = (id) => { if (desk.sel !== id) { desk.sel = id; desk.tab = '' } last = '' }
const keep = (n, from, to) => Math.round(Math.max(from, Math.min(Math.max(from, to), n)))
/** The API's own limits: shapes may run off the edge, everything else stays on the sheet. */
export function placed(el, o) {
	const shape = el.type === 'shape', most = shape ? SIDE * 1.5 : SIDE, least = shape ? 4 : 40, now = { x: el.x, y: el.y, w: el.w, h: el.h, ...o }
	const w = keep(now.w, least, most), h = keep(now.h, least, most)
	return { w, h, x: shape ? keep(now.x, 10 - w, SIDE - 10) : keep(now.x, 0, SIDE - w), y: shape ? keep(now.y, 10 - h, SIDE - 10) : keep(now.y, 0, SIDE - h) }
}
export function dye(o, step) { const id = desk.sel; edit((kit) => { const el = kit.elements.find((e) => e.id === id); if (el) Object.assign(el, o, ['x', 'y', 'w', 'h'].some((k) => k in o) ? placed(el, o) : {}) }, step && `${id} ${step}`) }
export const ground = (o, step) => edit((kit) => { Object.assign(kit.background, o) }, step && 'bg ' + step)
const newId = (kind) => `${kind}_${Math.random().toString(36).slice(2, 8)}`
export const has = (role) => !!desk.kit?.elements.some((e) => e.role === role)
export const full = computed(() => (desk.kit?.elements.length ?? 0) >= MOST)
/** Adds an element and selects it. */
export function add(kind, o = {}) {
	if (full.value) return say(`A template can have at most ${MOST} parts.`, null, true)
	const id = newId(kind), el = ROLES[kind] ? freshText(kind, id)
		: kind === 'brand' ? { id, type: 'brand', role: 'brand', x: 84, y: 880, w: 860, h: 110, align: 'left', showLogo: true, showName: true }
			: kind === 'picture' ? { id, type: 'picture', role: 'picture', x: 560, y: 90, w: 430, h: 430, radius: 40 } : { id, type: 'shape', role: 'decor', shape: kind, x: 330, y: 330, w: 420, h: kind === 'rect' ? 260 : 420, color: 'secondary', opacity: 1, radius: kind === 'rect' || kind === 'ring' ? 32 : 0, shadow: false }
	Object.assign(el, o)
	// Shapes go behind the words, so nothing is hidden by a new one.
	edit((kit) => { const first = kit.elements.findIndex((e) => e.type !== 'shape'); if (el.type === 'shape' || el.type === 'picture') kit.elements.splice(first < 0 ? kit.elements.length : first, 0, el); else kit.elements.push(el) })
	pick(id)
}
export function twinPart() { const el = chosen.value; if (el?.type !== 'shape' || full.value) return; const id = newId('decor'); edit((kit) => { kit.elements.splice(kit.elements.findIndex((e) => e.id === el.id) + 1, 0, { ...copy(el), id, ...placed(el, { x: el.x + 40, y: el.y + 40 }) }) }); pick(id) }
export function cut(id = desk.sel) {
	const el = desk.kit.elements.find((e) => e.id === id)
	if (!el) return
	if (el.role === 'headline' && desk.live) return say('A live template needs its headline. Withdraw it first.', null, true)
	edit((kit) => { kit.elements = kit.elements.filter((e) => e.id !== id) })
	if (desk.sel === id) desk.sel = ''
}
export const place = computed(() => desk.kit?.elements.findIndex((e) => e.id === desk.sel) ?? -1)
export function lift(way, id = desk.sel) { const at = desk.kit.elements.findIndex((e) => e.id === id), to = at + way; if (at < 0 || to < 0 || to >= desk.kit.elements.length) return; edit((kit) => { const [el] = kit.elements.splice(at, 1); kit.elements.splice(to, 0, el) }) }

/* ---------- pictures ---------- */
/** Sends a picture to the library, made smaller first. */
const send = async (file) => admin.post('/admin/media', await toBlob(await readPicture(file, 1600)))
/** Where a picture goes: the picture box if there is one, otherwise behind everything. */
const hold = (src, where) => (kit) => { const box = kit.elements.find((e) => e.role === 'picture'); if (where !== 'bg' && box) box.src = src; else kit.background = { ...kit.background, type: 'picture', src, scrim: kit.background.type === 'picture' ? kit.background.scrim : 0.7 } }
export async function upload(event, where) {
	const file = event.target.files[0]
	event.target.value = ''
	if (!file || desk.busy) return
	desk.busy = 'picture'
	try { const { src, url } = await send(file); edit((kit) => { kit.pics = { ...kit.pics, [src]: near(url) }; hold(src, where)(kit) }) } catch (error) { oops(error) } finally { desk.busy = '' }
}
const forAud = () => (desk.aud ? { audienceId: desk.aud } : {})
/** The AI makes a picture for this design and puts it in its place. */
export async function paint(subject) {
	if (!subject.trim() || desk.busy) return
	desk.busy = 'paint'
	const { id } = desk
	try {
		const made = await admin.post('/admin/ai/picture', { design: plainKit(desk.kit), subject: subject.trim(), topic: desk.name, ...forAud() })
		if (!desk.kit || desk.id !== id) return // another template is open by now
		edit((kit) => { kit.pics = { ...kit.pics, [made.media.src]: near(made.media.url) }; hold(made.media.src, chosen.value?.role === 'picture' ? 'pic' : desk.sel === 'bg' ? 'bg' : '')(kit) })
		desk.prompt = ''
	} catch (error) { oops(error) } finally { desk.busy = '' }
}
/** The AI changes the design as asked, in plain words. */
export async function refine(words = desk.ask) {
	if (!words.trim() || desk.busy) return
	const { id } = desk
	desk.busy = 'ai'
	desk.said = ''
	try {
		const made = await admin.post('/admin/ai/refine', { design: plainKit(desk.kit), instruction: words.trim(), ...forAud() })
		if (!desk.kit || desk.id !== id) return
		edit(() => { desk.kit = kitOf(made.design, made.pictures, desk.kit.pics) })
		if (!desk.kit.elements.some((e) => e.id === desk.sel)) desk.sel = ''
		Object.assign(desk, { ask: '', said: made.summary || 'Changed.', prompt: made.picturePrompt ?? '' })
	} catch (error) { oops(error) } finally { desk.busy = '' }
}

/* ---------- keeping it ---------- */
export const titled = computed(() => desk.name.trim() || (desk.kit?.elements.find((e) => e.role === 'headline')?.text ?? '').trim().slice(0, 80) || 'New template')
/** Saves it, live or as a draft. True when it is on the server. */
export async function save(live = desk.live, quiet) {
	if (desk.busy || !desk.kit) return false
	if (live && !desk.kit.elements.some((e) => e.role === 'headline' && e.text.trim())) { say('Add a headline before you publish it.', null, true); return false }
	const was = desk.live
	desk.busy = live ? 'live' : 'draft'
	const body = { name: titled.value, type: desk.type.trim(), description: desk.note.trim(), audienceId: desk.aud, design: plainKit(desk.kit), published: live }
	try {
		const t = await saveTemplate(desk.id, desk.id ? { ...body, version: desk.version } : body)
		if (!desk.id) forget()
		const { sel, tab } = desk
		Object.assign(desk, copy(t), { sel, tab })
		if (!desk.kit.elements.some((e) => e.id === sel)) desk.sel = ''
		settle()
		if (!quiet) say(live ? (was ? 'Saved. Users see it now' : `“${t.name}” is live for users`) : was ? `“${t.name}” is withdrawn` : 'Draft saved')
		return true
	} catch (error) {
		if (error.code !== 'conflict' || !desk.id) { oops(error); return false }
		desk.busy = ''
		const answer = await ask({ tone: 'save', icon: 'warn', title: 'Someone else changed this template', post: { design: showKit(desk.kit), title: titled.value }, text: 'It was saved from another place while you were working on it. You can keep your version as a copy, or go on with theirs.', buttons: [{ id: 'copy', label: 'Save mine as a copy', icon: 'copy' }, { id: 'theirs', label: 'Use theirs', icon: 'undo', bad: true }] })
		if (answer === 'copy') { Object.assign(desk, { id: 0, version: '', live: false, name: `${titled.value.slice(0, 74)} copy` }); return save(false, quiet) }
		if (answer === 'theirs') { const { id } = desk; await loadLibrary(); await openDesk(id) }
		return false
	} finally { desk.busy = '' }
}
/** Leaving with unsaved work asks first, like the post editor. Call it from the page's setup. */
export function guard() {
	const before = leaving.ask
	leaving.ask = async (page, from) => {
		if (from.path !== '/admin/template' || !dirty.value) return true
		const { live, id } = desk
		const answer = await ask({ tone: 'save', icon: 'templates', title: live ? 'Save your changes?' : 'Save this template as a draft?', post: { design: showKit(copy(desk.kit)), title: titled.value }, text: live ? `It stays live for ${desk.aud ? forWhom(desk.aud) : 'everyone'} with your changes. If you delete them, it stays as it is now.` : id ? 'If you delete your changes, the draft stays as you last saved it.' : 'It is not saved yet. If you delete it, it is gone.', buttons: [{ id: 'keep', label: live ? 'Save changes' : 'Save as draft', icon: 'check' }, { id: 'delete', label: id ? 'Delete changes' : 'Delete', icon: 'trash', bad: true }] })
		if (answer === 'keep') return save(live)
		if (answer === 'delete') { if (!id) forget(); mark.saved = what(); return true }
		return false
	}
	leaving.ask.busy = () => dirty.value
	onBeforeUnmount(() => { leaving.ask = before })
}
