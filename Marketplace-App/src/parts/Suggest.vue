<template>
	<section v-if="can('create') && suggestions.length" aria-label="Suggested posts" :class="phone ? 'phone' : 'card'">
		<div class="head"><h2>Suggested posts</h2></div>
		<div class="list"><button v-for="x in phone ? suggestions : suggestions.slice(0, 4)" :key="x.h" type="button" :class="{ card: phone }" :aria-label="`Use ${x.h}, for ${x.date}`" @click="useIt(x)"><Design :d="x.design" square class="pic" /><span class="grow"><span class="name">{{ x.h }}</span><span class="soft">{{ x.date }}</span></span><span class="blue use">Use</span></button></div>
	</section>
</template>

<script setup>
// Ready-made ideas for the next days. The section looks like "Best posts": rows on the web, cards that scroll sideways on a phone.
import { can } from '../store'
import { suggestions, useIt } from '../suggest'
import Design from './Design.vue'
defineProps({ phone: Boolean })
</script>

<style scoped>
button { color: #101114; font: inherit; text-align: left; cursor: pointer; } .soft { display: block; font-size: 13px; }
section.card { padding: 14px 20px; } section.card button { width: 100%; display: flex; align-items: center; gap: 13px; padding: 10px 0; border: 0; border-top: 1px solid #E3E4E9; background: none; } section.card .pic { flex: none; width: 44px; border-radius: 8px; } section.card .name { font-weight: 500; } section.card button:hover .name { color: #1B43C9; }
.phone .list { display: flex; gap: 12px; margin: 0 -20px; padding: 4px 20px 16px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 20px; scrollbar-width: none; } .phone button { position: relative; flex: 0 0 264px; box-sizing: border-box; scroll-snap-align: start; display: flex; gap: 14px; padding: 12px; }
.phone .pic { flex: none; width: 96px; border-radius: 16px; } .phone .grow { min-width: 0; line-height: 1.3; } .phone .name { display: block; font-weight: 600; font-size: 15px; } .phone .soft { margin-top: 3px; font-size: 14px; } .phone .use { position: absolute; left: 122px; bottom: 14px; font-weight: 600; }
</style>
