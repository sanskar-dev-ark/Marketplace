// The numbers of the Insights, Home and post pages. Only the sample posts have numbers: the networks' own ones are not collected yet.
import { computed, reactive } from 'vue'
import { NETS, addDays, daysBetween, posted, shortDay, today } from './store'

export const NAMES = ['Views', 'Likes', 'Comments', 'Shares', 'Saves', 'Interactions']
export const s = reactive({ measure: 5, net: 'all' })
/** What Insights leads with. Likes, shares and saves are part of the interactions and stay on the page of each post. */
export const MAIN = [5, 0, 2]
export const num = (x) => Math.round(x).toLocaleString('en-US')
const SPREAD = [0.46, 0.24, 0.13, 0.08, 0.05, 0.04] // how a post's numbers arrive over its first days
const age = (post) => Math.max(0, daysBetween(post.day, today.value))
const grown = (post) => SPREAD.slice(0, age(post) + 1).reduce((a, b) => a + b, 0)
const pick = (x, m) => (m === 5 ? x[1] + x[2] + x[3] + x[4] : x[m]) ?? 0

/** One number of one post so far, on one network or all of them. */
export const stat = (post, m, net = 'all') => Object.entries(post.stats ?? {}).reduce((sum, [n, x]) => (net === 'all' || net === n ? sum + pick(x, m) : sum), 0) * grown(post)
/** The same number, day by day since the post went out. */
export const dayByDay = (post, m, net) => SPREAD.slice(0, age(post) + 1).map((w, i) => ({ day: addDays(post.day, i), v: (stat(post, m, net) / grown(post)) * w }))

const first = computed(() => addDays(today.value, -29))
export const days = computed(() => Array.from({ length: 30 }, (_, i) => addDays(first.value, i)))
export const range = computed(() => `${shortDay(first.value)} to ${shortDay(today.value)}`)
export const inWindow = computed(() => posted.value.filter((p) => p.day >= first.value && p.day <= today.value))
export const withNumbers = computed(() => inWindow.value.filter((p) => p.stats && (s.net === 'all' || p.stats[s.net])))
const spread = (m, net, from) => { const line = Array(30).fill(0); for (const p of posted.value) if (p.stats) for (const x of dayByDay(p, m, net)) { const i = daysBetween(from, x.day); if (i >= 0 && i < 30) line[i] += x.v } return line }
export const line = (m, net = 'all') => spread(m, net, first.value)
const add = (list) => list.reduce((a, b) => a + b, 0)
/** Every measure with its total, and its change from the 30 days before (nothing where there is no earlier number). */
export const totals = (net = 'all') => NAMES.map((name, m) => { const now = add(line(m, net)), was = add(spread(m, net, addDays(first.value, -30))); return { m, name, v: now, change: was ? Math.round((now / was - 1) * 100) : null } })
export const shares = (m) => { const all = NETS.map((n) => ({ n, v: add(line(m, n)) })), sum = add(all.map((x) => x.v)); return all.map((x) => ({ ...x, share: sum ? (x.v / sum) * 100 : 0 })).sort((a, b) => b.v - a.v) }
export const byNetwork = computed(() => shares(5))
export const best = computed(() => [...inWindow.value].filter((p) => p.stats).sort((a, b) => stat(b, 5) - stat(a, 5)))

/** The posts of these 30 days, the strongest first. Those without numbers follow, newest first. */
export const ranked = computed(() => inWindow.value.filter((p) => s.net === 'all' || p.nets.includes(s.net)).toReversed().sort((a, b) => !!b.stats - !!a.stats || stat(b, s.measure, s.net) - stat(a, s.measure, s.net)))

/** The top of an axis: four even steps that are easy to read. */
export function nice(x) {
	const q = Math.max(x, 4) / 4, e = 10 ** Math.floor(Math.log10(q)), k = q / e
	return 4 * e * [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].find((step) => k <= step && (e >= 10 || step % 1 === 0))
}
export const NOTE = 'These are sample numbers. Insights from your own accounts are not collected yet.'
