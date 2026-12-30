// Runs a screen's logic: `state`, `setState` and `renderVals()`, which works out everything the template shows.
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'

export class Logic {
	setState(change) {
		Object.assign(this.state, typeof change === 'function' ? change(this.state) : change)
	}
}

/** Everything the template shows, worked out again whenever the state changes. */
export function useLogic(Screen) {
	const screen = new Screen()
	screen.state = reactive(screen.state ?? {})
	onMounted(() => screen.componentDidMount?.())
	onBeforeUnmount(() => screen.componentWillUnmount?.())
	return computed(() => screen.renderVals())
}
