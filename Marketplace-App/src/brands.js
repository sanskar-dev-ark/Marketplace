// The brand kit form, shared by the web and phone pages. It edits a copy, so nothing changes until it is saved.
import { computed, reactive, watch } from 'vue'
import { oops, say } from './actions'
import { fromTemplate, ink } from './design'
import { readLogo, readPicture } from './images'
import { room } from './plans'
import { blankBrand, brandById, copy, db, useBrand } from './store'
import { removeBrand, saveBrand } from './sync'

/** The admin can lock the logo (`logo`), the colours and font (`col`) and the name and phone (`det`). */
export const lockedBy = (brand, part) => !!brand?.locks?.[part]
/** What the kit's preview shows: designs in the brand's own colours, font, logo and phone. */
export const previews = (brand) => {
	const [bg, ac, dark] = brand.c
	const base = { ...fromTemplate('buns'), art: '', ft: brand.f, al: 'l', nm: true }
	return [
		{ ...base, h: 'Open this weekend', sub: 'Come and say hello', bg, tx: ink(bg), ac: ink(ac) === ink(bg) ? ink(bg) : ac, pic: 'shape', ly: 'classic' }, { ...base, h: 'New this month', sub: 'See what is on', bg: ac, tx: ink(ac), ac: bg, pic: 'shape', ly: 'band' },
		{ ...base, h: 'Bring a friend', sub: 'Free all week', bg: dark, tx: ink(dark), ac, pic: 'shape', ly: 'stack' },
		brand.photos?.[0] ? { ...base, h: 'See you soon', sub: '', pic: 'photo', ph: brand.photos[0], ly: 'full' } : { ...base, h: 'Thank you', sub: 'From all of us', bg: '#FFFFFF', tx: dark, ac: bg, pic: 'shape', ly: 'side' }
	]
}

export function useKit() {
	const s = reactive({ id: '', b: blankBrand(), busy: false, touched: false, error: '' })
	const isNew = computed(() => !brandById(s.id))
	const lock = computed(() => ({ logo: lockedBy(s.b, 'logo'), col: lockedBy(s.b, 'col'), det: lockedBy(s.b, 'det') }))
	function pick(id) { const b = brandById(id); Object.assign(s, { id: b ? id : '', b: b ? { photos: [], ...copy(b) } : blankBrand(), touched: false, error: '' }) }
	const set = (change) => { Object.assign(s.b, change); s.touched = true; s.error = '' }
	const color = (i, value) => set({ c: s.b.c.map((c, k) => (k === i ? value : c)) })

	async function logo(event) {
		const file = event.target.files[0]
		event.target.value = ''
		if (file) try { set({ logo: await readLogo(file), newLogo: true }) } catch (error) { oops(error) }
	}
	const noLogo = () => set({ logo: '', newLogo: true })
	async function photos(event) {
		const files = [...event.target.files]
		event.target.value = ''
		for (const file of files) {
			if (s.b.photos.length >= 24) { say('A brand can have up to 24 photos.', null, true); break }
			try { const p = await readPicture(file); set({ photos: [...s.b.photos, p] }) } catch (error) { oops(error) }
		}
	}
	const noPhoto = (i) => set({ photos: s.b.photos.filter((_, k) => k !== i) })

	/** Kept on this device at once, then on the server. Returns whether the form was complete. */
	async function save() {
		const name = s.b.name.trim()
		if (!name) { s.error = 'Give the brand a name.'; return false }
		if (db.brands.some((b) => b.id !== s.id && b.name.toLowerCase() === name.toLowerCase())) { s.error = 'You already have a brand with this name.'; return false }
		if (s.busy) return false
		if (!brandById(s.id) && !(await room('brands'))) return false
		s.busy = true
		let b = brandById(s.id)
		const added = !b
		if (b) Object.assign(b, copy(s.b), { name, changed: true }); else { db.brands.push({ ...copy(s.b), name, changed: true }); b = db.brands.at(-1); s.id = b.id; useBrand(b.id) }
		s.touched = false
		try { await saveBrand(b); Object.assign(s.b, copy(b)); say(added ? `${name} is added` : 'Brand saved. Your designs now use it.') } catch (error) { say(`Saved on this device only. ${error.message}`, { label: 'Try again', go: save }, true) } finally { s.busy = false }
		return true
	}
	function remove() {
		if (db.brands.length < 2) return say('Keep at least one brand.', null, true)
		const at = db.brands.findIndex((b) => b.id === s.id)
		const kept = db.brands[at]
		const was = db.cur
		db.brands.splice(at, 1)
		if (db.cur === kept.id) useBrand(db.brands[0].id)
		pick(db.cur)
		// Taken off the server only when it can no longer be undone.
		const later = setTimeout(() => Promise.resolve(removeBrand(kept)).catch(oops), 7200)
		say(`${kept.name} is deleted`, { label: 'Undo', go: () => { clearTimeout(later); db.brands.splice(at, 0, kept); useBrand(was); pick(kept.id) } })
		return true
	}
	// A change that arrives from another device is shown, unless this form is being edited.
	watch(() => brandById(s.id), (b) => { if (b && !s.touched) s.b = { photos: [], ...copy(b) } }, { deep: true })
	return { s, isNew, lock, pick, set, color, logo, noLogo, photos, noPhoto, save, remove }
}
