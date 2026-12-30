<template>
	<svg aria-hidden="true" :class="['tab-icon', name, { play }]" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="bold ? 2.2 : 1.8" stroke-linecap="round" stroke-linejoin="round">
		<!-- The roof pops up and settles, the door swings open and shut. -->
		<g v-if="name === 'home'" class="house">
			<path d="M9 20H4v-9M20 11v9h-5" />
			<path class="roof" d="M4 11l8-7 8 7" />
			<path d="M9 20v-6h6v6" />
			<path class="door" d="M9 14h6v6H9z" fill="currentColor" stroke="none" />
		</g>
		<!-- Two pages lift from the bottom and turn over the top, one after the other. -->
		<template v-else-if="name === 'calendar'">
			<rect x="3" y="5" width="18" height="16" rx="2.5" />
			<path class="marks" d="M7.5 14h.01M12 14h.01M16.5 14h.01M7.5 17.5h.01M12 17.5h.01" />
			<g v-for="n in 2" :key="n" class="leaf" :class="'leaf' + n"><path d="M3 10h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z" fill="#fff" /><path d="M8 14h8M8 17.5h5" /></g>
			<path d="M3 10h18" /><path class="rings" d="M8 3v4M16 3v4" />
		</template>
		<!-- The bars go up and down in turn; what is below the line is cut off, so their ends keep their shape. -->
		<template v-else-if="name === 'results'">
			<clipPath id="above-line"><rect x="-4" y="-8" width="32" height="28" /></clipPath>
			<g clip-path="url(#above-line)"><path class="bar bar1" d="M4 30V10" /><path class="bar bar2" d="M10 30V5" /><path class="bar bar3" d="M16 30V13" /></g>
			<path d="M21 20H3" />
		</template>
		<!-- The four tiles hop, one after the other. -->
		<template v-else-if="name === 'templates'"><rect v-for="([x, y], i) in [[3, 3], [14, 3], [14, 14], [3, 14]]" :key="i" class="tile" :style="{ animationDelay: i * 80 + 'ms', transformOrigin: `${x + 3.5}px ${y + 3.5}px` }" :x="x" :y="y" width="7" height="7" rx="1.8" /></template>
		<!-- The second person steps out from behind the first. -->
		<template v-else-if="name === 'audience'"><g class="first"><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6" /></g><path class="second" d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.700 3.500 5.500" /></template>
		<!-- The three dots hop, one after the other. -->
		<template v-else-if="name === 'more'"><circle v-for="n in 3" :key="n" class="dot" :style="{ animationDelay: (n - 1) * 90 + 'ms' }" :cx="7 * n - 2" cy="12" :r="bold ? 2.3 : 2" fill="currentColor" stroke="none" /></template>
		<!-- The person ducks, pops back up and nods hello. -->
		<g v-else class="person">
			<path class="body" d="M4 21c.6-4.4 3.7-7 8-7s7.4 2.6 8 7" />
			<circle class="head" cx="12" cy="8" r="4" />
		</g>
	</svg>
</template>

<script setup>
defineProps({ name: String, bold: Boolean, play: Boolean })
</script>

<style scoped>
.tab-icon { flex: none; overflow: visible; }
.tab-icon * { transform-box: view-box; }
.door, .leaf, .marks { opacity: 0; }

.play .house { transform-origin: 12px 20px; animation: land .7s cubic-bezier(.3, .7, .3, 1); }
.play .roof { animation: roof .7s cubic-bezier(.3, .7, .3, 1); }
.play .door { transform-origin: 9px 17px; animation: door .8s ease-in-out; }
@keyframes land { 0% { transform: scale(1.05, .9); } 30% { transform: scale(.97, 1.06); } 60% { transform: scale(1.03, .96); } 100% { transform: none; } }
@keyframes roof { 0%, 12% { transform: none; } 38% { transform: translateY(-3.5px); } 62% { transform: translateY(.8px); } 78%, 100% { transform: none; } }
@keyframes door { 0% { opacity: 1; transform: none; } 45%, 58% { opacity: 1; transform: scaleX(.18) skewY(-14deg); } 92% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }

.play .leaf { transform-origin: 12px 10px; animation: leaf .46s cubic-bezier(.45, .05, .55, .95) backwards; }
.play .leaf1 { animation-delay: .24s; }
.play .marks { animation: marks .8s; }
.play .rings { animation: rings .7s cubic-bezier(.3, .7, .3, 1); }
/* Up to edge-on, then over the top as the back of the page, fading as it goes. */
@keyframes leaf { 0% { opacity: 1; transform: none; } 50% { opacity: 1; transform: scaleY(.02); } 51% { opacity: 1; transform: scaleY(-.02); } 85% { opacity: .5; } 100% { opacity: 0; transform: scaleY(-.62); } }
@keyframes marks { 0%, 75% { opacity: 1; } 100% { opacity: 0; } }
@keyframes rings { 0%, 100% { transform: none; } 30% { transform: translateY(-1.2px); } 60% { transform: translateY(.5px); } }

.play .bar { animation: bar1 .8s ease-in-out; }
.play .bar2 { animation-name: bar2; }
.play .bar3 { animation-name: bar3; }
@keyframes bar1 { 25% { transform: translateY(-5px); } 52% { transform: translateY(3px); } 78% { transform: translateY(-1.5px); } }
@keyframes bar2 { 25% { transform: translateY(6px); } 52% { transform: translateY(-2.5px); } 78% { transform: translateY(1.5px); } }
@keyframes bar3 { 25% { transform: translateY(-2px); } 52% { transform: translateY(-7px); } 78% { transform: translateY(1.5px); } }

.play .body { animation: body .8s cubic-bezier(.3, .7, .3, 1); }
.play .head { transform-origin: 12px 12px; animation: head .8s cubic-bezier(.3, .7, .3, 1); }
@keyframes body { 0% { transform: none; } 18% { transform: translateY(2px); } 42% { transform: translateY(-1.5px); } 62%, 100% { transform: none; } }
@keyframes head { 0% { transform: none; } 18% { transform: translateY(3.5px) scale(1.08, .92); } 42% { transform: translateY(-2.5px) scale(.96, 1.05); } 62% { transform: translate(1.2px, .8px) rotate(14deg); } 80% { transform: translate(-.6px, 0) rotate(-6deg); } 100% { transform: none; } }
.play .dot { animation: dot .5s cubic-bezier(.3, .7, .3, 1) backwards; } @keyframes dot { 40% { transform: translateY(-6px); } 72% { transform: translateY(1.5px); } }
.play .tile { animation: tile .5s cubic-bezier(.3, .7, .3, 1) backwards; } @keyframes tile { 40% { transform: scale(.7) rotate(-14deg); } 70% { transform: scale(1.14) rotate(5deg); } }
.play .first { transform-origin: 9px 20px; animation: first .7s cubic-bezier(.3, .7, .3, 1); } .play .second { animation: second .7s cubic-bezier(.3, .7, .3, 1); } @keyframes first { 35% { transform: scale(1.06, .92); } 60% { transform: scale(.97, 1.05); } } @keyframes second { 0%, 15% { transform: translateX(-6px); opacity: 0; } 60% { transform: translateX(1.5px); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .play, .play * { animation: none !important; } }
</style>
