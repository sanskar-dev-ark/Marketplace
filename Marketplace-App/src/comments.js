// Answering comments, shared by the web inbox and the phone. The comments are samples: the networks' own ones are not collected yet.
import { say } from './actions'
import { brandOf, postById } from './store'

export const NOTE = 'These are sample comments. Replies are kept here and are not sent to a network.'
export const LISTS = [['new', 'New'], ['ans', 'Answered'], ['hid', 'Hidden']]
export const about = (c) => postById(c.post)?.title ?? (c.net === 'g' ? 'Google review' : 'A post')
export function answer(c) {
	if (!c.reply.trim()) return say('Write a reply first.', null, true)
	c.state = 'ans'
	say(`Reply to ${c.who} is saved`, { label: 'Undo', go: () => { c.state = 'new' } })
	return true
}
export function hide(c) { const was = c.state; c.state = 'hid'; say('Comment hidden', { label: 'Undo', go: () => { c.state = was } }) }
export const show = (c) => { c.state = 'new' }

/** Another way to answer, from what the comment is about. */
export function another(c) {
	const t = c.text.toLowerCase(), name = brandOf().name
	const ways = c.stars || /best|love|great|friendly|thank|nice/.test(t) ? [`Thank you so much, ${c.who}! It means a lot to all of us.`, `That made our day, ${c.who}. See you soon at ${name}.`, `Thank you, ${c.who}. We will pass this on to the team.`]
		: /\?/.test(t) && /bring|can i|may i/.test(t) ? [`Of course, ${c.who}. You are welcome to.`, `Yes, no problem at all. See you there, ${c.who}!`, `Yes, please do! Send us a message if you need anything.`]
			: /\?/.test(t) ? [`Good question, ${c.who}. Send us a message and we will tell you everything.`, `Hi ${c.who}, yes. You can read more in the post, or call us any time.`, `Thanks for asking, ${c.who}. We have sent you the details.`]
				: [`Thanks, ${c.who}. That is a good idea.`, `Noted, ${c.who}! Thank you.`, `Thank you for telling us, ${c.who}.`]
	c.reply = ways[(ways.indexOf(c.reply) + 1) % ways.length]
}
