import { reactive } from 'vue'
import './motion.css'

// Each page has its own bottom bar, so the tap is kept here: the bar on the page that opens finishes the animation.
export const tap = reactive({ to: '', n: 0 })
// Where the bar's marker was, so it can slide on from there on the page that opens.
export const mark = { at: -1 }
let timer
export function tapped(to) {
	tap.to = to
	tap.n++
	clearTimeout(timer)
	timer = setTimeout(() => { tap.to = '' }, 900)
}

// Holds an animation at its start until the element is on screen. If this never runs, the animation simply plays at once.
const seen = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
	for (const { target, isIntersecting } of entries) if (isIntersecting) { target.removeAttribute('data-wait'); seen.unobserve(target) }
})
const wait = (el) => { if (seen) { el.setAttribute('data-wait', ''); seen.observe(el) } }
const forget = (el) => { if (seen) seen.unobserve(el) }

// v-seen: only wait. v-fill="'width' | 'height' | 'draw'": grow a bar to its size, or draw a graph from left to right.
export const vSeen = { mounted: wait, unmounted: forget }
export const vFill = { created: (el, { value }) => el.setAttribute('data-fill', value), mounted: wait, unmounted: forget }
