<template>
	<div>
		<div class="head" style="margin-top: 0; margin-bottom: 10px"><h2>Post to</h2><a v-if="can('accounts')" href="/accounts" class="btn quiet blue" style="padding: 0 4px">Manage</a></div>
		<div class="accs" role="group" aria-label="Post to">
			<template v-for="x in rows" :key="x.id">
				<a v-if="!x.on && !has(x)" href="/accounts" class="acc"><span class="face" :style="face(x)">{{ short(x) }}<Net :n="x.n" :size="22" class="net" /></span><b :style="{ fontSize: size(x.name) }">{{ soft(x.name) }}</b><small class="bad">Sign in</small></a>
				<button v-else type="button" class="acc" :class="{ on: has(x) }" :aria-pressed="has(x)" :aria-label="`${x.name}, ${noteOf(x)}`" @click="toggle(x.id)"><span class="face" :style="face(x)">{{ short(x) }}<Net :n="x.n" :size="22" class="net" /><i v-if="has(x)" class="tick"><Icon name="check" :size="12" bold /></i></span><b :style="{ fontSize: size(x.name) }">{{ soft(x.name) }}</b><small :class="{ bad: !x.on }">{{ noteOf(x) }}</small></button>
			</template>
			<component :is="can('accounts') ? 'a' : 'span'" v-for="x in empty" :key="x.n" :href="can('accounts') ? '/accounts' : null" class="acc"><span class="face new"><Net :n="x.n" :size="26" /></span><b>{{ x.name }}</b><small>{{ !can('accounts') ? 'Not connected' : x.half ? 'Finish' : 'Connect' }}</small></component>
		</div>
		<p v-if="broken" class="bad note">{{ broken.name }} {{ broken.gone ? 'is not connected' : 'is signed out' }}. <a v-if="can('accounts')" href="/accounts" class="blue">Fix it</a><template v-if="can('accounts')"> or tap</template><template v-else>Tap</template> it to leave it out.</p>
		<p v-if="draft.video && chosen.some((x) => x.n === 'g')" class="soft note">Google takes only pictures, so it shows the cover.</p>
	</div>
</template>

<script setup>
// Every account of this brand as a tile that is tapped on or off. An account that was chosen before and is gone stays until it is taken off.
import { computed } from 'vue'
import { NAMES, accountOf, mine, networks } from '../accounts'
import { draft, toggle } from '../editor'
import { can, initials } from '../store'
import Icon from './Icon.vue'
import Net from './Net.vue'
const to = computed(() => draft.value.to ?? [])
const has = (x) => to.value.includes(x.id)
const ORDER = ['fb', 'ig', 'li', 'g'], TINT = { fb: ['#DCEAFF', '#0B4DA8'], ig: ['#FFE0EE', '#A3114F'], li: ['#D9EBFA', '#084A85'], g: ['#E3F4E8', '#14652D'] }
const rows = computed(() => [...mine.value, ...to.value.filter((id) => !mine.value.some((a) => a.id === id)).map(accountOf)].sort((a, b) => ORDER.indexOf(a.n) - ORDER.indexOf(b.n) || !!b.live - !!a.live))
const empty = computed(() => networks.value.filter((x) => !rows.value.some((a) => a.n === x.n)))
const noteOf = (x) => (x.gone ? 'Not connected' : x.again ? 'Signed out' : x.live ? NAMES[x.n] : x.real ? 'Not sending yet' : 'Sample')
const face = (x) => ({ background: TINT[x.n]?.[0], color: TINT[x.n]?.[1] })
const short = (x) => initials(x.name.replace(/^@/, '').replace(/[._-]+/g, ' '))
/** Names like @northside.events may break after the dot. */
const soft = (name) => name.replace(/([._-])/g, '$1\u200B')
/** One long word gets a little smaller, so that it stays on one line. */
const size = (name) => Math.min(12.5, Math.max(11, 160 / Math.max(...name.split(/[\s._-]/).map((w) => w.length)))) + 'px'
const chosen = computed(() => rows.value.filter(has))
/** A chosen account that cannot be posted to. */
const broken = computed(() => chosen.value.find((x) => !x.on))
</script>

<style scoped>
.accs { display: grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 14px 6px; }
.acc { min-width: 0; display: flex; flex-direction: column; align-items: center; padding: 4px 0; border: 0; background: none; color: #101114; font-family: inherit; text-align: center; text-decoration: none; border-radius: 14px; } button.acc { cursor: pointer; }
.face { position: relative; width: 56px; height: 56px; margin-bottom: 9px; display: flex; align-items: center; justify-content: center; border-radius: 50%; font-size: 18px; font-weight: 700; letter-spacing: -.02em; box-shadow: 0 0 0 1px rgba(16,17,20,.06); transition: transform .25s cubic-bezier(.3, 1.45, .5, 1), box-shadow .2s; } .face.new { background: #fff; box-shadow: none; border: 1.5px dashed #A3A8B5; box-sizing: border-box; }
.net { position: absolute; right: -5px; bottom: -4px; border-radius: 7px; box-shadow: 0 0 0 2px #fff; }
.acc.on .face { box-shadow: 0 0 0 2.5px #fff, 0 0 0 5px #2152F3; } .acc:active .face { transform: scale(.92); }
.acc[aria-pressed="false"] .face { filter: grayscale(1); opacity: .62; } .acc[aria-pressed="false"] b { color: #5A5E69; }
.tick { position: absolute; right: -5px; top: -4px; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #2152F3; color: #fff; box-shadow: 0 0 0 2px #fff; }
b { max-width: 100%; font-weight: 600; font-size: 12.5px; line-height: 1.25; overflow: hidden; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; } small { max-width: 100%; font-size: 12px; line-height: 1.35; color: #5A5E69; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bad { color: #B42318; } .note { margin: 12px 0 0; font-size: 13px; }
@media (prefers-reduced-motion: no-preference) { .tick { animation: tick .3s cubic-bezier(.3, 1.7, .5, 1); } @keyframes tick { from { transform: scale(.2); } } }
</style>
