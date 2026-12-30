// One question at a time, in a box over the page: before logging out, before a post goes out, and before leaving unsaved work.
import { shallowReactive } from 'vue'
import { networks } from './accounts'

export const question = shallowReactive({ open: null })
/** Asks, and gives the `id` of the button that was pressed, or null for Cancel, Escape and a press outside the box. */
export function ask(it) {
	question.open?.answer(null)
	return new Promise((done) => {
		const now = { ...it, answer: (id) => { if (question.open === now) question.open = null; done(id) } }
		question.open = now
	})
}

const names = (nets) => { const all = nets.map((n) => networks.value.find((x) => x.n === n)?.name ?? n); return all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : all[0] }
/** Before a post goes out: `when` is the day and time in words, or empty for now. */
export const sure = ({ design, title, nets, when }) => ask({
	tone: when ? 'plan' : 'go', icon: when ? 'calendar' : 'send', title: when ? 'Schedule this post?' : 'Post this now?', post: { design, title, nets },
	text: when ? `It goes out on ${when} to ${names(nets)}. You can change it until then.` : `It goes out right away to ${names(nets)}. Once it is posted, it cannot be taken back from here.`,
	buttons: [{ id: 'yes', label: when ? 'Schedule' : 'Post now', icon: when ? 'clock' : 'send' }]
}).then((id) => id === 'yes')

/** What a page with unsaved work asks before it is left: a function that says whether leaving is all right. */
export const leaving = { ask: null }
