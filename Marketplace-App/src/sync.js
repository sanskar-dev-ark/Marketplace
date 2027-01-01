// Saves brands and posts to the Marketplace API, and brings back what is there: from another device, or after a post went out.
import { reactive } from 'vue'
import { all, user } from './api'
import { NETWORKS, sending } from './accounts'
import { draw } from './design'
import { toAddress, toBlob, toJpeg } from './images'
import { links } from './clips'
import { blankBrand, brandOf, dateOf, db, isoDay, newId, readFile } from './store'

export const sync = reactive({ ready: false, message: '' })
const api = (n) => NETWORKS[n][0]
const short = (name) => Object.keys(NETWORKS).find((k) => NETWORKS[k][0] === name)
const time = (date) => date.toTimeString().slice(0, 5)

/** Sends the video of a post, once. */
async function sendVideo(video) {
	if (video.media) return
	const file = await readFile(video.id).catch(() => null)
	if (!file) throw new Error('The video is not on this device any more. Please make it again.')
	const there = await user.post('/videos', file)
	Object.assign(video, { media: there.id })
	links[there.id] = there.url
}
const upload = async (address, logo) => (await user.post('/media' + (logo ? '?logo=true' : ''), await toBlob(address))).id

/* ---------- brands ---------- */
export async function saveBrand(brand) {
	const kit = { name: brand.name.trim(), primaryColor: brand.c[0], secondaryColor: brand.c[1] }
	if (brand.newLogo) kit.logoMediaId = brand.logo ? await upload(brand.logo, true) : 0
	const saved = brand.kit ? await user.patch('/brand-kits/' + brand.kit, kit).catch((error) => { if (error.code === 'not_found') return user.post('/brand-kits', kit); throw error }) : await user.post('/brand-kits', kit)
	Object.assign(brand, { kit: saved.id, logoId: saved.logoMediaId ?? 0, newLogo: false, changed: false })
}
export const removeBrand = (brand) => (brand.kit ? user.remove('/brand-kits/' + brand.kit) : null)

async function pullBrands() {
	const kits = await user.get('/brand-kits')
	for (const kit of kits) {
		// A brand of the same name that was never saved is the same brand, seen from another device.
		let brand = db.brands.find((b) => b.kit === kit.id) ?? db.brands.find((b) => !b.kit && b.name === kit.name)
		if (!brand) { db.brands.push({ ...blankBrand(), id: 'kit-' + kit.id }); brand = db.brands.at(-1) }
		if (brand.newLogo || brand.changed) { brand.kit = kit.id; continue }
		Object.assign(brand, { kit: kit.id, name: kit.name, c: [kit.primaryColor, kit.secondaryColor, brand.c[2]] })
		if ((kit.logoMediaId ?? 0) !== (brand.logoId ?? 0)) Object.assign(brand, { logo: kit.logoUrl ? await fetchPicture(kit.logoUrl) : '', logoId: kit.logoMediaId ?? 0 })
	}
	for (const brand of [...db.brands]) if (brand.kit && !kits.some((k) => k.id === brand.kit)) brand.kit = 0
}
/** A picture from the API, kept as text so it can also be drawn into designs. */
async function fetchPicture(url) {
	try { const at = new URL(url); return await toAddress(await (await fetch(at.pathname + at.search)).blob()) } catch { return '' }
}

/* ---------- posts ---------- */
/** Saves a post there; `action` is draft, schedule or now. Its picture is drawn here, so what goes out is what was on screen. */
export async function savePost(post, action, again = false) {
	// A draft remembers every network. What is sent goes only to accounts the API can post to; with none of those it stays a sample here.
	const nets = action === 'draft' ? post.nets : sending(post)
	if (!nets.length && action !== 'draft') return keepSample(post, action)
	const brand = brandOf(post)
	if (!brand.kit) await saveBrand(brand)
	const { video } = post
	if (video) await sendVideo(video)
	const media = await upload(await toAddress(await toJpeg(draw(post.design, brand))), false)
	const body = { action, caption: post.caption, networks: nets.map(api), brandKitId: brand.kit, design: { background: { type: 'picture', src: 'media:' + media, color: 'primary', color2: 'secondary', angle: 45, scrim: 0 }, elements: [] }, ...(video && { videoMediaId: video.media, coverAtMs: video.at }), ...(action === 'schedule' && { scheduledAt: dateOf(post.day, post.time).toISOString() }) }
	try {
		const saved = post.remote ? await user.put('/posts/' + post.remote, body) : await user.post('/posts', body)
		take(post, saved)
	} catch (error) {
		user.remove('/media/' + media).catch(() => {})
		// The server threw the video away because no post used it for days: it is sent again from here.
		if (video && error.code === 'not_found' && await readFile(video.id).catch(() => null)) { video.media = 0; if (!again) return savePost(post, action, true) }
		throw error
	}
	// The picture of the version before this one is not needed any more.
	if (post.media) user.remove('/media/' + post.media).catch(() => {})
	post.media = media
}
function keepSample(post, action) {
	if (post.remote) { db.gone = [...(db.gone ?? []), post.remote]; user.remove('/posts/' + post.remote).catch(() => {}) }
	const now = new Date()
	Object.assign(post, { remote: 0, media: 0, sample: true, results: {}, status: action === 'now' ? 'done' : 'sched' }, action === 'now' && { day: isoDay(now), time: time(now) })
}
export const removePost = (post) => (post.remote ? user.remove('/posts/' + post.remote) : null)
export async function retryPost(post) { take(post, await user.post(`/posts/${post.remote}/retry`)); await pullPosts() }

function take(post, there) {
	const at = there.publishedAt ?? there.scheduledAt
	const state = there.status.toLowerCase()
	Object.assign(post, {
		remote: there.id, sample: false, status: { draft: 'draft', scheduled: 'sched', publishing: 'now', published: 'done', failed: 'err' }[state] ?? 'done',
		results: Object.fromEntries((there.results ?? []).map((r) => [short(r.network), { status: r.status.toLowerCase(), url: r.url, message: r.message }]))
	})
	// A while after it went out, only the cover is kept.
	if (there.video) { links[there.video.id] = there.video.url; if (post.video?.media !== there.video.id) post.video = { id: '', film: '', long: 0, ra: '', at: there.coverAtMs ?? 0, media: there.video.id } } else if (post.video?.media) post.video = null
	if (at) { const date = new Date(at); Object.assign(post, { day: isoDay(date), time: time(date) }) }
}
export async function pullPosts() {
	const there = await all(user, '/posts')
	for (const one of there) {
		// Deleted here, perhaps just before the page was closed.
		if (db.gone?.includes(one.id)) { if (Date.now() - started > 8000) user.remove('/posts/' + one.id).catch(() => {}); continue }
		let post = db.posts.find((p) => p.remote === one.id)
		if (!post) {
			const src = one.imageUrl ? await fetchPicture(one.imageUrl) : ''
			db.posts.push({ id: newId(), brand: (db.brands.find((b) => b.kit === one.brandKitId) ?? brandOf()).id, title: one.caption.split('\n')[0].slice(0, 60) || 'Post', design: { src, h: '', sub: '', ...(one.video && { vid: true }) }, caption: one.caption, nets: one.networks.map(short).filter(Boolean), day: '', time: '', status: 'draft', edited: Date.parse(one.updatedAt) || 0 })
			post = db.posts.at(-1)
		}
		take(post, one)
	}
	// Deleted on another device.
	db.posts = db.posts.filter((p) => !p.remote || there.some((t) => t.id === p.remote))
	return there
}

let watching
const started = Date.now()
/** Looks again while something is on its way out, and otherwise every now and then. */
export function startSync() {
	const look = async () => {
		clearTimeout(watching)
		if (!document.hidden) try { if (!sync.ready) await pullBrands(); await pullPosts(); Object.assign(sync, { ready: true, message: '' }) } catch (error) { sync.message = error.message }
		const soon = db.posts.some((p) => p.status === 'now' || (p.remote && p.status === 'sched' && dateOf(p.day, p.time) - Date.now() < 90_000))
		watching = setTimeout(look, soon ? 3000 : 60_000)
	}
	document.addEventListener('visibilitychange', () => { if (!document.hidden) look() })
	return look()
}
export const lookSoon = () => { clearTimeout(watching); watching = setTimeout(startLook, 1500) }
const startLook = async () => { await pullPosts().catch(() => {}); if (db.posts.some((p) => p.status === 'now')) lookSoon() }

