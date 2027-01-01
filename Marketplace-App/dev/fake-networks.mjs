// Pretends to be Facebook, Instagram, LinkedIn, Google and OpenAI, so everything can be tried before the real apps and keys
// exist. Nothing is sent anywhere. A caption with the word "fail" is refused by Facebook the first time, to try "Try again".
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'

const samplePicture = readFileSync(new URL('sample.jpg', import.meta.url)).toString('base64')

const posted = [] // { place, id, text, at }
const refused = new Set()
let count = 0
const elsewhere = { id: 'by-hand', text: 'Posted directly on the Page, not from here.', at: new Date(Date.now() - 2 * 86400_000) }
const on = (place) => [...posted.filter((p) => p.place === place), elsewhere]
const field = (raw, name) => {
	const part = new RegExp(`name="?${name}"?\\r\\n(?:[^\\r\\n]+\\r\\n)*\\r\\n([\\s\\S]*?)\\r\\n--`).exec(raw)
	return part ? part[1] : (new URLSearchParams(raw).get(name) ?? '')
}
/** The parts LinkedIn wants a video in: 4 MB each. */
const cut = (size) => Array.from({ length: Math.ceil(size / 4194304) }, (_, i) => ({ uploadUrl: 'https://upload.demo/video', firstByte: i * 4194304, lastByte: Math.min(size, (i + 1) * 4194304) - 1 }))
const publish = (place, text) => { const id = `demo-post-${++count}`; posted.push({ place, id, text, at: new Date() }); return id }

const html = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/* A sample AI: fixed answers in the right shape, no model. */
const text = (role, words, y, h, more) => ({ id: role, type: 'text', role, text: words, x: 84, y, w: 900, h, color: 'white', fill: null, size: 44, weight: 400, align: 'left', valign: 'top', uppercase: false, radius: 20, ...more })
const sampleDesign = (headline, background, picture) => ({
	background: { type: picture ? 'picture' : 'gradient', color: 'primary', color2: 'secondary', angle: 45, scrim: picture ? 0.8 : 0, ...background },
	elements: [text('headline', headline.slice(0, 80), 260, 380, { size: 100, weight: 700, valign: 'bottom' }), text('subline', 'Sample answer, no AI is connected', 670, 110), { id: 'brand', type: 'brand', x: 84, y: 880, w: 860, h: 110, align: 'left', showLogo: true, showName: true }]
})
function sampleAnswer({ text: { format }, input }) {
	const asked = JSON.parse(input[0].content)
	if (format.name === 'designs') {
		const { minItems } = format.schema.properties.options
		const looks = [{}, { type: 'solid', color: 'night' }, { color: 'primaryDark', color2: 'primary', angle: 120 }, { color: 'secondary', color2: 'primary' }]
		const picture = /picture":true/i.test(input[0].content)
		return { options: Array.from({ length: minItems }, (_, i) => ({ name: `Sample ${i + 1}`, description: 'A sample, not made by an AI', type: 'General', design: sampleDesign(asked.brief?.brief ?? asked.brief ?? 'Sample', picture ? {} : looks[i], picture), picturePrompt: picture ? 'A bright room' : null })) }
	}
	if (format.name === 'template_suggestions') return { picks: asked.templates.slice(0, 2).map((t) => ({ id: String(t.id), reason: 'Sample suggestion' })), tone: 'Friendly' }
	if (format.name === 'post_copy') {
		const caption = `Sample caption about: ${asked.topic}`.slice(0, asked.captionMax - 10) + '\n\n#sample'
		return { texts: Object.fromEntries(['badge', 'headline', 'subline', 'detail', 'cta'].map((role) => [role, asked.fields[role] ? `Sample ${role}`.slice(0, asked.fields[role].max) : null])), caption, shortCaption: caption.slice(0, 200), hashtags: ['#sample'], missing: ['the address'] }
	}
	return { design: { ...asked.design, background: { ...asked.design.background, type: 'solid', color: 'night' } }, picturePrompt: null, summary: 'Sample change: a dark background.' }
}

createServer(async (request, response) => {
	const parts = []
	for await (const part of request) parts.push(part)
	const raw = Buffer.concat(parts).toString()
	const url = new URL(request.url, 'http://localhost:5091')
	const path = url.pathname
	const query = url.searchParams
	const json = (value) => response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(value))

	if (/^\/(www\.facebook\.com|www\.instagram\.com|www\.linkedin\.com|accounts\.google\.com)\//.test(path) && request.method === 'GET') {
		const back = new URL(query.get('redirect_uri'))
		if (!['localhost', process.env.HOST_IP].includes(back.hostname)) return response.writeHead(400).end()
		const to = (values) => { const u = new URL(back); for (const [k, v] of Object.entries({ state: query.get('state'), ...values })) u.searchParams.set(k, v); return html(u.href) }
		return response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(`<!doctype html><meta name="viewport" content="width=device-width"><title>Stand-in sign-in</title>
			<body style="font:16px system-ui;max-width:420px;margin:15vh auto;padding:16px;text-align:center"><h1 style="font-size:22px">Stand-in for ${html(path.split('/')[1])}</h1>
			<p>The network's real sign-in page opens here. Nothing real is contacted.</p>
			<p><a href="${to({ code: 'demo' })}">Allow</a> &nbsp; <a href="${to({ error: 'access_denied' })}">Cancel</a></p>`)
	}
	if (path.endsWith('/oauth/access_token') || path.endsWith('/accessToken') || path.endsWith('/token') || path.endsWith('/access_token')) return json({ access_token: 'demo', refresh_token: 'demo', expires_in: 5184000 })
	if (path.endsWith('/me/accounts')) return json({ data: ['Sunrise Clinic', 'Sunrise Pharmacy'].map((name, i) => ({ id: `demo-${i}`, name, access_token: 'demo', tasks: ['CREATE_CONTENT'] })) })
	if (path.endsWith('/v27.0/me')) return json({ user_id: 'demo', username: 'sunriseclinic', name: 'Sunrise Clinic' })
	if (path.endsWith('/v2/userinfo')) return json({ sub: 'demo', name: 'Demo Person' })
	if (path.endsWith('/v1/accounts')) return json({ accounts: [{ name: 'accounts/1' }] })
	if (path.endsWith('/locations')) return json({ locations: [{ name: 'locations/1', title: 'Sunrise Clinic', storefrontAddress: { addressLines: ['1 Main Road'], locality: 'Surat' } }] })
	if (path.endsWith('/revoke')) return json({})

	/* posting and reading */
	const posting = request.method === 'POST'
	const place = path.split('/').at(-2)
	if (path.startsWith('/graph.facebook.com/') && /\/(feed|photos)$/.test(path)) {
		if (!posting) return json({ data: on(place).map((p) => ({ id: p.id, message: p.text, created_time: p.at.toISOString(), permalink_url: 'https://www.facebook.com/', reactions: { summary: { total_count: 12 } }, comments: { summary: { total_count: 3 } } })) })
		const text = field(raw, 'caption') || field(raw, 'message')
		if (/\bfail\b/i.test(text) && !refused.has(text)) { refused.add(text); return response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { message: 'The stand-in Facebook refused this post, as asked.' } })) }
		return json({ post_id: publish(place, text) })
	}
	if (path.startsWith('/graph.instagram.com/')) {
		if (path.endsWith('/media') && posting) return json({ id: `box-${publish('box', field(raw, 'caption'))}` })
		if (path.endsWith('/media_publish')) return json({ id: publish('instagram', posted.find((p) => `box-${p.id}` === field(raw, 'creation_id'))?.text ?? '') })
		if (path.endsWith('/media')) return json({ data: on('instagram').map((p) => ({ id: p.id, caption: p.text, media_type: 'IMAGE', permalink: 'https://www.instagram.com/', timestamp: p.at.toISOString(), like_count: 20, comments_count: 1 })) })
		return json({ status_code: 'FINISHED', permalink: 'https://www.instagram.com/' })
	}
	if (/^\/graph-video\.facebook\.com\/.*\/videos$/.test(path)) return raw.length > 50_000 ? json({ id: publish(place, field(raw, 'description')) }) : json({ error: { message: 'There is no video in this post.' } })
	if (path === '/api.linkedin.com/rest/videos') return json(query.get('action') === 'initializeUpload' ? { value: { video: 'urn:li:video:demo', uploadToken: '', uploadInstructions: cut(JSON.parse(raw).initializeUploadRequest.fileSizeBytes) } } : {})
	if (path.startsWith('/api.linkedin.com/rest/videos/')) return json({ status: 'AVAILABLE' })
	if (path === '/upload.demo/video') return response.writeHead(200, { ETag: '"part"' }).end()
	if (path === '/api.linkedin.com/rest/images') return json({ value: { uploadUrl: 'https://upload.demo/picture', image: 'urn:li:image:demo' } })
	if (path === '/upload.demo/picture') return json({})
	if (path === '/api.linkedin.com/rest/posts' && posting) return response.writeHead(201, { 'x-restli-id': publish('linkedin', JSON.parse(raw).commentary) }).end()
	if (path.endsWith('/localPosts')) return json(posting ? { name: publish('google', JSON.parse(raw).summary), searchUrl: 'https://www.google.com/' } : { localPosts: on('google').map((p) => ({ name: p.id, summary: p.text, createTime: p.at.toISOString(), searchUrl: 'https://www.google.com/' })) })
	if (path.endsWith('/reviews')) return json({ reviews: [{ name: 'r1', reviewer: { displayName: 'A visitor' }, starRating: 'FIVE', comment: 'Kind and quick.', createTime: elsewhere.at.toISOString(), reviewReply: { comment: 'Thank you!' } }], averageRating: 4.8, totalReviewCount: 1 })

	if (path === '/openai/responses') return json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(sampleAnswer(JSON.parse(raw))) }] }] })
	if (path === '/openai/images/generations') return json({ data: [{ b64_json: samplePicture }] })
	response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { message: 'The stand-in network cannot do that.' } }))
}).listen(5091, '127.0.0.1')
