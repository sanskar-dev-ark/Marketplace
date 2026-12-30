// Which audience is open for changing. A link can open one: ?new=1 or ?id=2.
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { audienceOf, lib, loadLibrary } from './library'

export function useAudience() {
	const { query } = useRoute(), box = ref(null)
	loadLibrary()
	const stop = watch(() => lib.ready, (ready) => { if (!ready) return; box.value = query.new ? {} : audienceOf(+query.id) ?? null; setTimeout(() => stop()) }, { immediate: true })
	return box
}
