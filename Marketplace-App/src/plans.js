// What a plan allows, how much of it is used, and what happens when it is full. Plans are samples set by the admin (see admin.js):
// the API has no plans or limits per user yet, so the counting is done here.
import { computed } from 'vue'
import { used as accountsUsed } from './accounts'
import { say } from './actions'
import { adm } from './admin'
import { ask } from './confirm'
import { go } from './router'
import { can, copy, db, statusOf, today } from './store'

/** What is limited: its name for one and for more, its icon, and how the limit is written on a plan. */
export const LIMITS = {
	posts: { one: 'post', more: 'posts', icon: 'send', each: 'posts a month', tone: 'a' },
	accounts: { one: 'account', more: 'accounts', icon: 'accounts', each: 'social accounts', tone: 'd' },
	brands: { one: 'brand', more: 'brands', icon: 'brands', each: 'brands', tone: 'b' },
	people: { one: 'person', more: 'people', icon: 'team', each: 'people in the team', tone: 'c' },
	ai: { one: 'AI design', more: 'AI designs', icon: 'wand', each: 'AI designs a month', tone: 'a' }
}
export const price = (p) => `₹${p.price.toLocaleString('en-IN')}`
export const planOf = (u) => adm.plans.find((p) => p.id === u?.plan) ?? adm.plans[0]
/** A user's own limit goes before the one of the plan. `null` means there is none. */
export const limitOf = (u, what) => u?.own?.[what] ?? planOf(u)[what]
export const amount = (max, what) => (max == null ? `No limit on ${LIMITS[what].more}` : `${max.toLocaleString('en-IN')} ${what === 'posts' ? (max === 1 ? 'post' : 'posts') + ' a month' : what === 'ai' ? (max === 1 ? 'AI design' : 'AI designs') + ' a month' : max === 1 ? { accounts: 'social account', brands: 'brand', people: 'person, no team' }[what] : LIMITS[what].each}`)

/* ---------- the person's own plan ---------- */
export const me = computed(() => adm.users.find((u) => u.id === 'me'))
export const myPlan = computed(() => planOf(me.value))
const COUNT = {
	posts: (month, except) => db.posts.filter((p) => p.id !== except && p.day?.startsWith(month) && ['done', 'sched', 'now'].includes(statusOf(p))).length,
	accounts: () => accountsUsed.value, brands: () => db.brands.length, people: () => db.team.length, ai: () => me.value.ai
}
const thisMonth = () => today.value.slice(0, 7)
export const usedOf = (what, month = thisMonth(), except = '') => COUNT[what](month, except)
export const meters = computed(() => Object.keys(LIMITS).map((id) => { const max = limitOf(me.value, id), n = usedOf(id); return { id, ...LIMITS[id], n, max, p: max == null ? 0 : Math.round((n / Math.max(1, max)) * 100), full: max != null && n >= max } }))
export const meter = (id) => meters.value.find((m) => m.id === id)

/** Whether one more fits. If not, says so and offers the plans; with `draft` the answer can also be to save the post as a draft. */
export async function room(what, { month = thisMonth(), except = '', draft = false } = {}) {
	const max = limitOf(me.value, what)
	if (max == null || usedOf(what, month, except) < max) return true
	const owner = db.team.find((p) => p.r === 'owner')?.n
	const later = what === 'posts' && month !== thisMonth() ? ' for that month' : what === 'posts' || what === 'ai' ? ' this month' : ''
	const answer = await ask({
		tone: 'plan', icon: 'lock', title: `You have used all ${max} ${max === 1 ? LIMITS[what].one : LIMITS[what].more}${later}`,
		text: `The ${myPlan.value.n} plan has room for ${max}${what === 'posts' || what === 'ai' ? ' each month' : ''}. ${can('plan') ? 'A bigger plan gives you more at once.' : `Ask ${owner ?? 'the owner'} for a bigger plan.`}${draft ? ' You can keep this post as a draft until then.' : ''}`,
		buttons: [can('plan') && { id: 'plan', label: 'See plans', icon: 'star' }, draft && { id: 'draft', label: 'Save as draft', icon: 'check' }].filter(Boolean)
	})
	if (answer === 'plan') go('/plan')
	return answer === 'draft' ? 'draft' : false
}
/** Counts one use of the AI. */
export const countAi = () => { me.value.ai++ }

/** Moves to another plan. A sample: there is no payment yet. */
export async function choose(p) {
	const was = me.value.plan, up = p.price > myPlan.value.price
	const over = Object.keys(LIMITS).filter((k) => p[k] != null && usedOf(k) > p[k]).map((k) => LIMITS[k].more)
	const answer = await ask({
		tone: up ? 'go' : 'save', icon: up ? 'star' : 'down', title: `${up ? 'Upgrade' : 'Change'} to ${p.n}?`,
		text: `${p.price ? `${price(p)} a month.` : 'This plan is free.'} This is a sample: no payment is taken.${over.length ? ` You have more ${over.length > 1 ? `${over.slice(0, -1).join(', ')} and ${over.at(-1)}` : over[0]} than this plan allows. They stay, but you cannot add new ones.` : ''}`,
		buttons: [{ id: 'yes', label: up ? 'Upgrade' : 'Change plan', icon: 'check' }]
	})
	if (answer !== 'yes') return
	const logged = copy(adm.log)
	me.value.plan = p.id
	adm.log = [{ t: `${db.me.name} moved to the ${p.n} plan`, at: Date.now() }, ...adm.log].slice(0, 30)
	say(`You are on ${p.n} now`, { label: 'Undo', go: () => { me.value.plan = was; adm.log = logged } })
}
/** The month's posts are running out: only then the plan is mentioned where a post is sent. */
export const few = computed(() => meter('posts').p >= 80)
