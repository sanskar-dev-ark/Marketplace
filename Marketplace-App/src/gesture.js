// Fingers: one way to follow a drag, used by everything on the phone that can be swiped or pulled.
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** A short buzz, on phones that have one. */
export const buzz = (ms = 8) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms) }

/**
 * Follows a finger (or the mouse) along one axis. Nothing happens until the movement is clearly along it, so scrolling keeps working.
 * may(event): whether to look at this press. move(distance). end(distance, speed in px/ms), also with 0, 0 when the browser takes over.
 * Gives back what stops it.
 */
export function follow(el, { axis = 'x', may = () => true, start, move, end }) {
	let id = null, x = 0, y = 0, on = false, last = 0, at = 0, speed = 0
	const along = (e) => (axis === 'x' ? e.clientX - x : e.clientY - y)
	const across = (e) => (axis === 'x' ? e.clientY - y : e.clientX - x)
	const down = (e) => { if (id !== null || e.button || !may(e)) return; id = e.pointerId; x = e.clientX; y = e.clientY; on = false; last = 0; at = e.timeStamp; speed = 0 }
	const go = (e) => {
		if (e.pointerId !== id) return
		const d = along(e)
		if (!on) {
			if (Math.abs(across(e)) > 10 && Math.abs(across(e)) > Math.abs(d)) { id = null; return }
			if (Math.abs(d) < 9) return
			on = true
			try { el.setPointerCapture(id) } catch { /* the finger is gone already */ }
			start?.(e)
		}
		if (e.timeStamp > at) speed = .7 * ((d - last) / (e.timeStamp - at)) + .3 * speed
		last = d; at = e.timeStamp
		move?.(d)
	}
	const up = (e) => {
		if (e.pointerId !== id) return
		id = null
		if (!on) return
		on = false
		if (e.type === 'pointercancel') return end?.(0, 0)
		// The press that ends a drag is not a tap on what lies under it.
		const stop = (c) => { c.preventDefault(); c.stopPropagation() }
		el.addEventListener('click', stop, { capture: true, once: true })
		setTimeout(() => el.removeEventListener('click', stop, { capture: true }), 60)
		end?.(along(e), e.timeStamp - at > 90 ? 0 : speed)
	}
	const still = (e) => { if (!e.target.closest?.('input, textarea')) e.preventDefault() } // links and pictures are not dragged away
	const on_ = [['pointerdown', down], ['pointermove', go], ['pointerup', up], ['pointercancel', up], ['dragstart', still]]
	for (const [name, work] of on_) el.addEventListener(name, work)
	return () => { for (const [name, work] of on_) el.removeEventListener(name, work) }
}

/** v-pull="close": a panel at the bottom of a phone gets a grip, and pulling it down closes it. */
export const vPull = {
	mounted(el, { value }) {
		el.pullClose = value
		const grip = document.createElement('div')
		grip.className = 'grip'
		grip.setAttribute('aria-hidden', 'true')
		el.prepend(grip)
		el.pullStop = follow(grip, {
			axis: 'y',
			start: () => { el.style.transition = 'none' },
			move: (d) => { el.style.transform = `translateY(${d > 0 ? d : d / 6}px)` },
			end: (d, speed) => {
				el.style.transition = calm() ? 'none' : 'transform .26s cubic-bezier(.2, .9, .3, 1)'
				if (d > 110 || (d > 20 && speed > .5)) { el.style.transform = 'translateY(105%)'; buzz(); setTimeout(() => el.pullClose(), calm() ? 0 : 170) } else el.style.transform = ''
			}
		})
	},
	updated(el, { value }) { el.pullClose = value },
	unmounted(el) { el.pullStop?.() }
}
