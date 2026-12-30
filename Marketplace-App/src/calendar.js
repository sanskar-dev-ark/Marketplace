// What the web and phone calendars share.
import { reactive } from 'vue'
import { addDays, dateOf, isoDay, today, weekday } from './store'

export const monday = (day) => addDays(day, -weekday(day))
/** The days of a month's page: whole weeks, from Monday. */
export function grid(day) {
	const first = day.slice(0, 8) + '01'
	const last = dateOf(first)
	last.setMonth(last.getMonth() + 1, 0)
	const start = monday(first)
	return Array.from({ length: Math.ceil((weekday(first) + last.getDate()) / 7) * 7 }, (_, i) => addDays(start, i))
}
export const DOT = { fb: '#1877F2', ig: '#E1306C', li: '#0B2F6B', g: '#1E8E3E' }
// The month the phone's calendar was left on.
export const page = reactive({ day: '' })
export const thisMonth = () => (page.day ||= today.value)
export const stepMonth = (n) => { const d = dateOf(thisMonth().slice(0, 8) + '01'); d.setMonth(d.getMonth() + n); page.day = isoDay(d) }
/** "New post" pressed on a day: the next new post starts on that day. */
export const wanted = { day: '' }
export const wish = (day) => { wanted.day = day }
