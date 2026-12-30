// What the admin can do with a user of the sample list, from any page.
import { adm, change } from './admin'
import { newId } from './store'

const keep = (u) => adm.users.find((x) => x.id === u.id)
export const block = (u) => { const off = u.st === 'Active'; change('users', `${u.n} is ${off ? 'blocked' : 'unblocked'}`, `${off ? 'blocked' : 'unblocked'} ${u.n}`, () => { keep(u).st = off ? 'Blocked' : 'Active' }) }
export const setPlan = (u, plan) => change('users', 'Plan changed', `moved ${u.n} to ${adm.plans.find((p) => p.id === plan).n}`, () => { keep(u).plan = plan })
/** A limit of this user's own. Without a number, the one of the plan counts again. */
export const setLimit = (u, what, text) => { const n = String(text).trim() === '' ? undefined : Math.max(0, Math.min(1e6, Math.round(+text) || 0)); change('users', n === undefined ? 'The plan’s limit counts again' : 'Limit saved', `changed a limit of ${u.n}`, () => { const own = { ...keep(u).own }; if (n === undefined) delete own[what]; else own[what] = n; keep(u).own = own }) }
export const drop = (u) => change('users', `${u.n} is removed`, `removed ${u.n}`, () => { adm.users = adm.users.filter((x) => x.id !== u.id) })

/* ---------- plans ---------- */
/** How many users are on a plan. */
export const on = (p) => adm.users.filter((u) => u.plan === p.id).length
export function addPlan() {
	const id = newId(), taken = (n) => adm.plans.some((p) => p.n === n)
	let n = 'New plan', k = 2
	while (taken(n)) n = `New plan ${k++}`
	change('plans', `${n} is added`, `added the plan ${n}`, () => adm.plans.push({ id, n, price: 499, posts: 30, accounts: 6, brands: 2, people: 3, ai: 100 }))
	return id
}
