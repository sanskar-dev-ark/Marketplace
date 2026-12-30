// What both overview pages count and list, all of it from the library on the API.
import { computed } from 'vue'
import { forWhom, lib, live, unfinished } from './library'
import { clock } from './store'

export const hello = computed(() => { const h = clock.now.getHours(); return h < 5 ? 'Hello' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' })
export const sums = computed(() => [{ label: 'Live', to: '/admin/templates?show=live', n: live.value.length }, { label: 'Drafts', to: '/admin/templates?show=draft', n: unfinished.value.length }, { label: 'Audiences', to: '/admin/audiences', n: lib.audiences.length }])
const newest = (list) => [...list].sort((a, b) => b.at - a.at)
export const fresh = computed(() => newest(live.value))
export const waiting = computed(() => newest(unfinished.value))
/** How many live templates each audience finds. Those for everyone count on their own. */
export const spread = computed(() => {
	const rows = [{ id: 0, name: forWhom(0) }, ...lib.audiences].map((a) => ({ id: a.id, name: a.name, live: live.value.filter((t) => t.aud === a.id).length, draft: unfinished.value.filter((t) => t.aud === a.id).length }))
	const most = Math.max(1, ...rows.map((r) => r.live + r.draft))
	return rows.map((r) => ({ ...r, a: (r.live / most) * 100, b: (r.draft / most) * 100 }))
})
