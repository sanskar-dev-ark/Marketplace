// Shows the page on this computer and swaps the API key for a token. The key stays here and never reaches the browser.
//
// FOR SAMPLE DATA ONLY: there is no sign-in, so everyone who opens the page is the same user, and an admin too. With HOST_IP
// set, others on the same network can open it. The API itself stays on this computer; only what the page needs is passed on. In a real
// app, your own server does what /token does here, and who() looks at who is signed in.
import { createServer } from 'node:http'
import { existsSync, readdirSync, readFileSync, watchFile, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { PAGES as ROUTES } from './src/routes.js'

const PORT = 3000
const LOCAL = `http://localhost:${PORT}` // the address the API knows this page by
const HOST = process.env.HOST_IP || 'localhost'
const ORIGIN = `http://${HOST}:${PORT}`
const STANDIN = 'http://localhost:5091'
const API = process.env.API ?? 'http://localhost:5080'
const who = () => ({ userId: process.env.USER_ID ?? 'local-user', admin: process.env.ADMIN !== 'no' })
const here = (path) => new URL(path, import.meta.url)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.eot': 'application/vnd.ms-fontobject' }
const PAGES = new Set(ROUTES.map((page) => page.path))
// Only the files that were built, listed once at the start: no address can reach anything else.
if (!existsSync(here('dist/index.html'))) { console.error('Run "npm start", which builds the app first.'); process.exit(1) }
const built = () => new Set(readdirSync(here('dist'), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.split('/dist/').pop()))
let FILES = built()
watchFile(here('dist/index.html'), { interval: 1000 }, () => { if (existsSync(here('dist/index.html'))) FILES = built() }).unref() // built again while running

async function post(path, headers, body) {
	const response = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) })
	const answer = await response.json()
	if (!response.ok) throw new Error(answer.error?.message ?? `The API answered ${response.status}`)
	return answer
}

// The first time, adds this page to the local API as a client app and keeps its key in .key (ignored by Git).
const apiKey = () => (key ??= findKey().catch((error) => { key = null; throw error }))
let key
async function findKey() {
	if (existsSync(here('.key'))) return readFileSync(here('.key'), 'utf8').trim()
	const settings = JSON.parse(readFileSync(here('../Marketplace-Api/src/Marketplace.Api/appsettings.Local.json'), 'utf8'))
	const owner = { 'X-Owner-Key': settings.Marketplace.OwnerKey }
	const client = await post('/v1/owner/clients', owner, { name: 'Marketplace app', allowedOrigins: [LOCAL] })
	const made = await post(`/v1/owner/clients/${client.id}/keys`, owner, { name: 'web server', canAdmin: true, allowedIps: ['127.0.0.1', '::1'] })
	writeFileSync(here('.key'), made.key, { mode: 0o600 })
	return made.key
}

// What the page may reach through this server. Owner, token and user-details addresses are never passed on.
const PASSED = /^\/(v1\/(admin\/)?(audiences|templates|brand-kits|media|designs|posts|videos|connections|calendar|profile|ai|generate|refine|picture)(\/[\w-]+)*|media\/\d+\.(jpg|mp4)|previews\/\d+\/\d+\.jpg|oauth\/\w+\/callback)$/
const SIGN_IN = /^\/standin(\/(www\.facebook\.com|www\.instagram\.com|www\.linkedin\.com|accounts\.google\.com)\/[\w./-]*)$/
async function pass(request, response, target) {
	const parts = []
	let size = 0
	for await (const part of request) { if ((size += part.length) > (request.url === '/v1/videos' ? 105_000_000 : 12_000_000)) return response.writeHead(413).end(); parts.push(part) }
	let body = Buffer.concat(parts)
	const starting = request.url.endsWith('/start')
	if (starting) body = Buffer.from(body.toString().replaceAll(ORIGIN, LOCAL))
	const headers = {}
	for (const name of ['authorization', 'content-type', 'accept', 'range']) if (request.headers[name]) headers[name] = request.headers[name]
	if (request.headers.origin) headers.origin = LOCAL
	const answer = await fetch(target, { method: request.method, headers, body: body.length ? body : undefined, redirect: 'manual' })
	const back = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }
	if (answer.headers.get('content-type')) back['Content-Type'] = answer.headers.get('content-type')
	for (const name of ['content-range', 'accept-ranges']) if (answer.headers.get(name)) back[name] = answer.headers.get(name)
	const next = answer.headers.get('location')
	if (next) back.Location = next.replace(LOCAL, ORIGIN)
	let data = Buffer.from(await answer.arrayBuffer())
	if (starting) data = Buffer.from(data.toString().replace(STANDIN, ORIGIN + '/standin'))
	response.writeHead(answer.status, back).end(data)
}

const server = createServer(async (request, response) => {
	const send = (status, type, body) => response.writeHead(status, {
		'Content-Type': TYPES[type], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
		'Content-Security-Policy': `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https: ${API}; media-src 'self' blob: ${API}; connect-src 'self' ${API}; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`
	}).end(body)
	// Another website must not be able to reach this under a name of its own, or ask for a token.
	if (request.headers.host === `localhost:${PORT}` && HOST !== 'localhost' && request.method === 'GET') return response.writeHead(302, { Location: ORIGIN + request.url }).end()
	if (request.headers.host !== `${HOST}:${PORT}`) return send(403, '.txt', `Open ${ORIGIN}`)
	const path = request.url.split('?')[0]
	const query = request.url.slice(path.length)
	if (PASSED.test(path) || (SIGN_IN.test(path) && request.method === 'GET')) {
		if (request.headers.origin && request.headers.origin !== ORIGIN) return send(403, '.json', '{}')
		try { return await pass(request, response, path.startsWith('/standin') ? STANDIN + path.slice(8) + query : API + path + query) } catch (error) {
			console.error(error.message)
			return response.headersSent ? response.end() : send(502, '.json', JSON.stringify({ error: { message: 'The Marketplace API is not running.' } }))
		}
	}
	if (path === '/token' && request.method === 'POST') {
		if (request.headers.origin !== ORIGIN) return send(403, '.json', '{}')
		try {
			let asked = ''
			for await (const part of request) if ((asked += part).length > 200) return send(413, '.json', '{}')
			const { userId, admin } = who(request)
			const role = JSON.parse(asked || '{}').role === 'admin' ? 'admin' : 'user'
			if (role === 'admin' && !admin) return send(403, '.json', JSON.stringify({ message: 'Only an admin can do that.' }))
			const { token } = await post('/v1/tokens', { 'X-Api-Key': await apiKey() }, { userId, role })
			return send(200, '.json', JSON.stringify({ token, api: ORIGIN, admin }))
		} catch (error) {
			console.error(error.message)
			return send(502, '.json', JSON.stringify({ message: 'The Marketplace API is not running, or it refused this page. See the terminal.' }))
		}
	}
	const file = PAGES.has(path) ? 'index.html' : path.slice(1)
	if (request.method !== 'GET' || !FILES.has(file)) return send(404, '.txt', 'Not found')
	// A new build can take a file away while this runs.
	const body = await readFile(here('dist/' + file)).catch(() => null)
	if (body) send(200, extname(file), body)
	else send(404, '.txt', 'Not found')
})
for (const host of new Set(['127.0.0.1', '::1', ...(HOST === 'localhost' ? [] : [HOST])])) createServer(server.listeners('request')[0]).listen(PORT, host)
console.log(`Open ${ORIGIN}`)
