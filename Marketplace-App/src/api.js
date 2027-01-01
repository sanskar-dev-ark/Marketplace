// Every call to the Marketplace API. Failures are thrown as errors whose message can be shown to people.
import { reactive } from 'vue'

export const session = reactive({ api: '', admin: false })
const tokens = {}

// Our own server decides who is signed in and whether they are an admin; it swaps its API key for a token.
async function signIn(role) {
	const response = await fetch('/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) }).catch(() => null)
	const answer = await response?.json().catch(() => null)
	if (!response?.ok) throw new Error(answer?.message ?? 'You could not be signed in. Is the app\'s server running?')
	Object.assign(session, { api: answer.api, admin: answer.admin })
	return answer.token
}

export function token(role = 'user', fresh = false) {
	if (fresh || !tokens[role]) tokens[role] = signIn(role).catch((error) => { delete tokens[role]; throw error })
	return tokens[role]
}


async function call(method, path, body, role = 'user') {
	for (let again = true; ; again = false) {
		const file = body instanceof Blob
		const authorization = 'Bearer ' + (await token(role, !again))
		let response
		try {
			response = await fetch(session.api + '/v1' + path, {
				method, signal: AbortSignal.timeout(file && body.type === 'video/mp4' ? 900_000 : 200_000),
				headers: { Authorization: authorization, ...(body && { 'Content-Type': file ? body.type : 'application/json' }) },
				body: file ? body : body && JSON.stringify(body)
			})
		} catch (error) {
			throw new Error(error.name === 'TimeoutError' ? 'This took too long. Please try again.' : 'The Marketplace API could not be reached. Is it running?')
		}
		if (response.status === 401 && again) continue // tokens last an hour: get a new one, once
		const answer = response.status === 204 ? null : await response.json().catch(() => null)
		if (!response.ok) throw Object.assign(new Error(answer?.error?.message ?? 'Something went wrong. Please try again.'), { code: answer?.error?.code })
		return answer
	}
}

const as = (role) => ({
	get: (path) => call('GET', path, undefined, role),
	post: (path, body) => call('POST', path, body, role),
	put: (path, body) => call('PUT', path, body, role),
	patch: (path, body) => call('PATCH', path, body, role),
	remove: (path) => call('DELETE', path, undefined, role)
})
export const user = as('user')
export const admin = as('admin')

/** Every page of a list. */
export async function all(who, path) {
	const items = []
	for (let page = 1; ; page++) {
		const answer = await who.get(`${path}${path.includes('?') ? '&' : '?'}pageSize=100&page=${page}`)
		items.push(...answer.items)
		if (!answer.items.length || items.length >= answer.total) return items
	}
}

