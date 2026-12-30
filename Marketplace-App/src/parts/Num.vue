<template>
	<span v-seen class="num"><span class="whole">{{ v }}</span><span class="digits" aria-hidden="true"><template v-for="c in chars" :key="c.key"><span v-if="c.digit" class="cell"><span class="real">{{ c.text }}</span><i :style="{ transform: `translateY(${-(10 + +c.text) * 5}%)`, animationDelay: c.delay }"></i></span><template v-else>{{ c.text }}</template></template></span></span>
</template>

<script setup>
// A number whose digits roll to their value. The whole number is also in the page, unseen, for copying and screen readers.
import { computed } from 'vue'

const props = defineProps({ v: { type: [String, Number], required: true } })
// Counted from the right, so the units stay the units when a number gets longer.
const chars = computed(() => [...String(props.v)].map((text, i, all) => ({ text, digit: /\d/.test(text), key: all.length - i, delay: `${Math.min(i, 6) * 60}ms` })))
</script>

<style scoped>
.num { position: relative; white-space: nowrap; }
.whole { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.digits { user-select: none; -webkit-user-select: none; }
/* contain: overflow would move the digits off the line of the text beside them, and clip-path would let the hidden
   digits make the page scroll. The sides are open a little, so a wide digit is not cut while it passes through a narrow 1. */
.cell { position: relative; display: inline-block; contain: paint; padding: 0 .12em; margin: 0 -.12em; }
.real { color: transparent; }
i { position: absolute; left: -.1em; right: -.1em; top: 0; font-style: normal; text-align: center; pointer-events: none; transition: transform .6s cubic-bezier(.2, .8, .2, 1); animation: roll 1.1s cubic-bezier(.16, .84, .24, 1) backwards; }
i::before { content: '0\A 1\A 2\A 3\A 4\A 5\A 6\A 7\A 8\A 9\A 0\A 1\A 2\A 3\A 4\A 5\A 6\A 7\A 8\A 9'; display: block; white-space: pre; }
@keyframes roll { from { transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) { i { transition: none; animation: none; } }
</style>
