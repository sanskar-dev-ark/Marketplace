// What to post next, for the home page: a day worth marking that is near, or else an idea for the next day with nothing on it.
import { computed } from 'vue'
import { wish } from './calendar'
import { looks } from './create'
import { fromTemplate } from './design'
import { go } from './router'
import { DAYS, addDays, brandOf, daysBetween, newPost, posts, shortDay, today, weekday } from './store'

const INDIA = /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)
// Only days with the same date every year: [month-day, headline, second line].
const MARKED = [
	['01-01', 'Happy New Year', 'From all of us'], ['02-14', 'Happy Valentine’s Day', 'With love from all of us'], ['03-08', 'Happy Women’s Day', 'Thank you to every one of you'], ['04-07', 'World Health Day', 'Take a little care of yourself today'], ['04-22', 'Happy Earth Day', 'Small steps count'],
	['06-05', 'World Environment Day', 'Plant something today'], ['06-21', 'International Yoga Day', 'Take a deep breath'], ['12-25', 'Merry Christmas', 'From all of us'],
	...(INDIA ? [['01-26', 'Happy Republic Day', 'From all of us'], ['08-15', 'Happy Independence Day', 'From all of us'], ['09-05', 'Happy Teachers’ Day', 'Thank you to every teacher'], ['10-02', 'Gandhi Jayanti', 'Remembering Gandhiji today']] : [])
]
const ANY = [['Meet our team', 'The people behind it all', 'friends'], ['Behind the scenes', 'See how we get ready'], ['Thank you', 'For your support', 'friends'], ['What should we do next?', 'Tell us in the comments'], ['Come and say hello', 'We would love to see you', 'friends']]

/** Up to five, each for a day of its own and in another of the brand's looks. */
export const suggestions = computed(() => {
	const now = today.value, mine = posts.value, has = (h) => mine.some((p) => p.title?.toLowerCase().includes(h.toLowerCase()))
	const near = MARKED.map(([md, h, sub]) => ({ h, sub, day: [0, 1].map((n) => `${+now.slice(0, 4) + n}-${md}`).find((d) => d > now) })).filter((x) => daysBetween(now, x.day) <= 10 && !has(x.h)).sort((a, b) => (a.day < b.day ? -1 : 1))
	const taken = new Set([...mine.map((p) => p.day), ...near.map((x) => x.day)])
	let free = now
	const next = () => { do free = addDays(free, 1); while (taken.has(free)); return free }
	const turn = daysBetween('2026-01-01', now) % ANY.length // another one first every day
	const any = [...ANY.slice(turn), ...ANY.slice(0, turn)].filter(([h]) => !has(h)).map(([h, sub, pic]) => ({ h, sub, pic, day: next() }))
	const colors = looks()
	return [...near, ...any].slice(0, 5).map((x, i) => {
		const [bg, tx, ac] = colors[i % 4]
		return { ...x, date: `${DAYS[weekday(x.day)].slice(0, 3)} ${shortDay(x.day)}`, design: { ...fromTemplate('buns'), art: '', tpl: '', base: [bg, tx, ac], h: x.h, sub: x.sub, bg, tx, ac, ft: brandOf().f, al: 'l', pic: x.pic ?? 'shape', ph: '', ly: ['classic', 'stack', 'classic', 'side'][i % 4], nm: true } }
	})
})
export function useIt({ design, day }) {
	wish(day)
	newPost(design)
	go('/post')
}
