// Pictures people add: made smaller, and kept as PNG or JPEG text that can be stored and drawn anywhere.
const SAFE = /^data:image\/(png|jpeg|webp|gif|svg\+xml)[;,]/

export const load = (src) => new Promise((done, fail) => {
	const image = new Image()
	image.onload = () => done(image)
	image.onerror = () => fail(new Error('This picture could not be opened. Please try a PNG or JPG.'))
	image.src = src
})

/** A picture file as a data address, at most `side` pixels long. Drawing it again also drops anything hidden in the file. */
export async function readPicture(file, side = 1400, see = false) {
	if (!file?.type.startsWith('image/')) throw new Error('Please choose a picture.')
	if (file.size > 25_000_000) throw new Error('This picture is larger than 25 MB. Please choose a smaller one.')
	const address = URL.createObjectURL(file)
	try {
		const image = await load(address)
		const w = image.naturalWidth || 512
		const h = image.naturalHeight || 512
		// Drawings (SVG) have no pixels of their own, so they are drawn at full size.
		const scale = file.type === 'image/svg+xml' ? side / Math.max(w, h) : Math.min(1, side / Math.max(w, h))
		const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) })
		const pen = canvas.getContext('2d')
		if (!see) { pen.fillStyle = '#fff'; pen.fillRect(0, 0, canvas.width, canvas.height) }
		pen.drawImage(image, 0, 0, canvas.width, canvas.height)
		return canvas.toDataURL(see ? 'image/png' : 'image/jpeg', 0.86)
	} finally { URL.revokeObjectURL(address) }
}
/** A logo keeps its see-through parts. */
export const readLogo = (file) => readPicture(file, 512, true)

export const isPicture = (src) => typeof src === 'string' && SAFE.test(src)
export const toBlob = async (address) => (await new Promise((done) => {
	const [head, body] = address.split(',')
	const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0))
	done(new Blob([bytes], { type: head.slice(5).split(';')[0] }))
}))
export const toAddress = (blob) => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = fail; r.readAsDataURL(blob) })

const fonts = new Map()
/** The page's fonts as text, the ones that `drawing` is written in: a picture made from a drawing cannot reach font files. */
export async function fontText(drawing) {
	const rules = [...document.styleSheets].flatMap((sheet) => { try { return [...sheet.cssRules] } catch { return [] } }).filter((rule) => rule instanceof CSSFontFaceRule)
	const name = (rule) => rule.style.getPropertyValue('font-family').replace(/["']/g, '')
	// The part of each font with the plain letters. Its range is written in several ways: U+0000-00FF, or U+0, U+D, U+20-7E.
	const wanted = rules.filter((rule) => { const range = rule.style.getPropertyValue('unicode-range').trim(); return name(rule) && drawing.includes(name(rule)) && (!range || /U\+0*(0|20)-0*(7E|FF)\b/i.test(range)) })
	const read = async (rule) => {
		const [, url, kind] = /url\("?([^")]+\.(woff2|ttf))"?\)/.exec(rule.cssText) ?? []
		if (!url) return ''
		const data = await toAddress(await (await fetch(new URL(url, rule.parentStyleSheet.href ?? location.href))).blob())
		return `@font-face{font-family:${rule.style.getPropertyValue('font-family')};font-weight:${rule.style.getPropertyValue('font-weight') || 400};font-style:${rule.style.getPropertyValue('font-style') || 'normal'};src:url(${data}) format("${kind === 'ttf' ? 'truetype' : kind}")}`
	}
	return (await Promise.all(wanted.map((rule) => { if (!fonts.has(rule)) fonts.set(rule, read(rule).catch((error) => { fonts.delete(rule); throw error })); return fonts.get(rule) }))).join('')
}

/** A finished drawing as a 1080 by 1080 JPEG. Other shapes are centred on their own background colour. */
export async function toJpeg({ W, H, inner, bg }) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W * 1080 / Math.max(W, H))}" height="${Math.round(H * 1080 / Math.max(W, H))}" viewBox="0 0 ${W} ${H}"><style>${await fontText(inner)}</style>${inner}</svg>`
	const image = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
	await image.decode?.().catch(() => {})
	const canvas = Object.assign(document.createElement('canvas'), { width: 1080, height: 1080 })
	const pen = canvas.getContext('2d')
	pen.fillStyle = bg
	pen.fillRect(0, 0, 1080, 1080)
	const paint = () => pen.drawImage(image, (1080 - image.width) / 2, (1080 - image.height) / 2)
	paint()
	// Safari shows the fonts only from the second drawing on.
	await new Promise((done) => setTimeout(done, 60))
	paint()
	return new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.92))
}
