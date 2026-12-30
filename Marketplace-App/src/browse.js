// Finding a template: live or draft, for whom, and by its words. One place for the phone's page and the desktop's.
import { computed, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { forWhom, insideOf, lib, live, unfinished } from './library'

export function useBrowse() {
	const { query } = useRoute()
	const b = reactive({ show: ['live', 'draft'].includes(query.show) ? query.show : 'all', aud: query.aud === undefined || !Number.isInteger(+query.aud) ? -1 : +query.aud, q: '', more: null })
	const words = (t) => `${t.name} ${t.type} ${t.note} ${forWhom(t.aud)} ${t.kit.elements.map((e) => e.text ?? '').join(' ')}`.toLowerCase()
	const rows = computed(() => { const q = b.q.trim().toLowerCase(); return lib.items.filter((t) => (b.show === 'all' || t.live === (b.show === 'live')) && (b.aud < 0 || t.aud === b.aud) && (!q || words(t).includes(q))).sort((x, y) => y.at - x.at) })
	const shows = computed(() => [['all', `All ${lib.items.length}`], ['live', `Live ${live.value.length}`], ['draft', `Drafts ${unfinished.value.length}`]])
	const auds = computed(() => [{ id: -1, name: 'All audiences', n: lib.items.length }, { id: 0, name: 'For everyone', n: insideOf(0).length }, ...lib.audiences.map((a) => ({ id: a.id, name: a.name, n: insideOf(a.id).length }))])
	const clear = () => Object.assign(b, { show: 'all', aud: -1, q: '' })
	return { b, rows, shows, auds, clear }
}
