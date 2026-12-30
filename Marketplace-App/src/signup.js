// Setting up a new business: the same choices on the web and the phone. The brand is added once a name is given, and the previews use it at once.
import { computed, reactive } from 'vue'
import { oops } from './actions'
import { fromTemplate, ink } from './design'
import { readLogo } from './images'
import { blankBrand, brandById, copy, db, useBrand } from './store'
import { saveBrand } from './sync'

export const KINDS = [['club', 'Club or class', 'Come and try it', 'First visit free'], ['cafe', 'Café or bakery', 'Fresh today', 'Come in from 8'], ['salon', 'Salon or spa', 'New season colour', 'Book this week'], ['gym', 'Gym or studio', 'Your first class', 'Free on Saturday'], ['clinic', 'Clinic', 'Time for a check-up?', 'Book online'], ['home', 'Property', 'Open house', 'Sunday, 2 to 4'], ['shop', 'Shop', 'New in: linen', 'In store now'], ['other', 'Something else', 'Say hello', 'We are open']]
export const SETS = [['Pink', '#E3127E', '#BDF2D5', '#0B3B2B'], ['Violet', '#5A1FD1', '#FFCFDF', '#4A0D2B'], ['Teal', '#0B7F78', '#CFC0FF', '#34117A'], ['Red', '#D9202A', '#D3EEE8', '#101114'], ['Blue', '#2456F0', '#FF9CC2', '#0B3B2B'], ['Black', '#101114', '#2BEA8F', '#5A1FD1']]

/** An email address or a phone number: either can be used to log in. */
export const isContact = (x) => /^\S+@\S+\.\S+$/.test(x.trim()) || /^\d{7,15}$/.test(x.trim().replace(/[\s()+-]/g, ''))
/** The first step of signing up. Gives back what is missing, or nothing. */
export function signMe({ name, email }) {
	if (!name.trim()) return 'Add your name'
	if (!isContact(email)) return 'Enter an email or phone number'
	db.me = { name: name.trim(), email: email.trim() }
	const mine = db.team.find((p) => p.me)
	if (mine) Object.assign(mine, { n: db.me.name, e: db.me.email })
	db.from = ''
	return ''
}

export function useSetup() {
	const s = reactive({ b: { ...blankBrand(), c: SETS[4].slice(1) }, kind: 'club', error: '', busy: false })
	const shown = computed(() => ({ ...s.b, name: s.b.name.trim() || 'Your business' }))
	const designs = computed(() => {
		const [, , h, sub] = KINDS.find((k) => k[0] === s.kind)
		const [bg, ac, dark] = s.b.c
		const base = { ...fromTemplate('buns'), art: '', ft: s.b.f, al: 'l', nm: true, pic: 'shape' }
		return [{ ...base, h, sub, bg, tx: ink(bg), ac: ink(ac) === ink(bg) ? ink(bg) : ac, ly: 'classic' }, { ...base, h: 'Bring a friend', sub: 'Free all week', bg: ac, tx: ink(ac), ac: ink(dark) === ink(ac) ? ink(ac) : dark, pic: 'friends', ly: 'stack', al: 'm' }, { ...base, h: 'Opening hours', sub: 'Every day, 8 to 6', bg: dark, tx: ink(dark), ac: ink(ac) === ink(dark) ? ink(dark) : ac, ly: 'band' }]
	})
	async function logo(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { s.b.logo = await readLogo(file); s.b.newLogo = true } catch (error) { oops(error) } }
	/** Adds the brand, or changes it when the person went back a step. */
	async function add() {
		const name = s.b.name.trim()
		if (!name) { s.error = 'Add your business name to continue'; return false }
		if (db.brands.some((b) => b.id !== s.b.id && b.name.toLowerCase() === name.toLowerCase())) { s.error = 'You already have a brand with this name'; return false }
		let b = brandById(s.b.id)
		if (b) Object.assign(b, copy(s.b), { name, kit: b.kit, changed: true }); else { db.brands.push({ ...copy(s.b), name, changed: true }); b = db.brands.at(-1) }
		useBrand(b.id)
		s.busy = true
		// Kept on this device if the server cannot be reached; the brand page saves it again.
		await saveBrand(b).then(() => { s.b.newLogo = false }).catch(() => {})
		s.busy = false
		return true
	}
	return { s, shown, designs, logo, add }
}
