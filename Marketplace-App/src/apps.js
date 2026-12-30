// Partner apps, such as Doctor Diary, whose users come in without a second login. Samples for now: on the server an app is added, given its
// keys and stopped with the server's own command. What is here has the same parts, so it can be connected once the API offers them.
import { computed } from 'vue'
import { say } from './actions'
import { adm, change, log } from './admin'
import { ask } from './confirm'
import { ago, copy, db, newId } from './store'

export const appOf = (id) => adm.apps.find((a) => a.id === id)
/** The app the person came in from, if any. */
export const from = computed(() => appOf(db.from))
export const markOfApp = (a) => ({ name: a.n, logo: a.logo, c: [a.color], f: 'modern' })
export const live = (a) => a.keys.filter((k) => !k.off)
export const share = (n, max) => (max == null ? 0 : Math.round((n / Math.max(1, max)) * 100))
/** "3 min ago", "yesterday", "16 Dec" */
export const when = (at) => { const t = ago(at); return /min|hour/.test(t) ? t + ' ago' : /^\d/.test(t) ? t : t.toLowerCase() }
export const lastUsed = (a) => { const at = Math.max(0, ...live(a).map((k) => k.last ?? 0)); return at ? `Last used ${when(at)}` : live(a).length ? 'Not used yet' : 'No key yet' }
export const MODELS = { tm: ['gpt-6.2-sol'], im: ['gpt-image-2.6-flare', 'gpt-image-2.6-sunburst'] }

/* ---------- checking what is typed ---------- */
const url = (text) => { try { const u = new URL(/^[a-z]+:/i.test(text) ? text : 'https://' + text); return u.protocol === 'https:' && u.hostname.includes('.') ? u : null } catch { return null } }
/** A web address with https, or nothing if it is not one. */
export const cleanUrl = (text) => { const u = text.trim() && url(text.trim()); return u ? u.href.replace(/\/$/, '') : '' }
export const isIp = (text) => {
	const [ip, size, ...more] = text.split('/')
	if (more.length || (size !== undefined && !/^\d{1,3}$/.test(size))) return false
	if (/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) return ip.split('.').every((n) => +n < 256) && +(size ?? 32) <= 32
	return /^[\da-f:]+$/i.test(ip) && +(size ?? 128) <= 128 && (ip.split('::').length === 2 || ip.split(':').length === 8)
}
export const ipsOf = (text) => text.split(/[\s,;]+/).filter(Boolean)

/* ---------- apps ---------- */
export function addApp(n, site) {
	const a = { id: newId(), n, color: '#5A1FD1', logo: '', site, back: site, st: 'Active', users: 0, max: 100, used: 0, lim: 1000, tm: MODELS.tm[0], im: MODELS.im[0], keys: [] }
	change('apps', `${n} is added`, `added the app ${n}`, () => adm.apps.push(a))
	return a.id
}
export const saveApp = (a, o, noted = `changed the app ${a.n}`) => change('apps', 'Saved', noted, () => Object.assign(appOf(a.id), o))
export async function blockApp(a) {
	if (a.st === 'Blocked') return change('apps', `${a.n} is unblocked`, `unblocked the app ${a.n}`, () => { appOf(a.id).st = 'Active' })
	const yes = await ask({ tone: 'out', icon: 'lock', title: `Block ${a.n}?`, text: `Its keys stop working at once, and its ${a.users.toLocaleString('en-IN')} user${a.users === 1 ? '' : 's'} cannot open Marketplace until you unblock it. Nothing is deleted.`, buttons: [{ id: 'yes', label: 'Block this app', icon: 'lock' }] })
	if (yes === 'yes') change('apps', `${a.n} is blocked`, `blocked the app ${a.n}`, () => { appOf(a.id).st = 'Blocked' })
	return yes === 'yes'
}
export async function dropApp(a) {
	const yes = await ask({ tone: 'out', icon: 'trash', title: `Remove ${a.n}?`, text: 'The app and its keys are removed. Its users keep their work, but they can no longer come in from the app.', buttons: [{ id: 'yes', label: 'Remove app', icon: 'trash' }] })
	if (yes !== 'yes') return false
	change('apps', `${a.n} is removed`, `removed the app ${a.n}`, () => { adm.apps = adm.apps.filter((x) => x.id !== a.id) })
	return true
}

/* ---------- keys ---------- */
const letters = (n) => { const SET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint32Array(n))].map((x) => SET[x % SET.length]).join('') }
/** Makes a key and gives it back whole. Only its last four letters are kept, so this is the one time it can be seen. */
export function makeKey(a, { n, ips, admin }) {
	const whole = `mk_sample_${letters(32)}`
	appOf(a.id).keys.unshift({ id: newId(), n, end: whole.slice(-4), made: Date.now(), last: 0, ips, admin, off: false })
	log(`made the key ${n} for ${a.n}`)
	return whole
}
export async function cancelKey(a, k) {
	const last = live(a).length === 1
	const yes = await ask({ tone: 'out', icon: 'lock', title: `Cancel the key “${k.n}”?`, text: `Whatever still uses it stops working at once.${last ? ` It is the only key of ${a.n}, so its users cannot come in until there is a new one.` : ''}`, buttons: [{ id: 'yes', label: 'Cancel this key', icon: 'close' }] })
	if (yes === 'yes') { const was = copy(adm.apps); appOf(a.id).keys.find((x) => x.id === k.id).off = true; log(`cancelled the key ${k.n} of ${a.n}`); say('The key is cancelled', { label: 'Undo', go: () => { adm.apps = was } }) }
}
