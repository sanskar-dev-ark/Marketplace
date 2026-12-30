<template>
	<div class="bellbox" @keydown.esc="close">
		<button ref="btn" type="button" class="bell" :class="{ phone }" :aria-label="unseen ? `Notifications, ${unseen} new` : 'Notifications'" :aria-expanded="open" @click="toggle">
			<svg :key="n" aria-hidden="true" :class="{ rings: n }" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="clap" d="M10 20.500a2.200 2.200 0 0 0 4 0" /><g class="cup"><path d="M12 3v1.500" /><path d="M5.500 17.500h13c-1.300-1.500-1.700-3-1.700-6.200C16.800 7.300 15 4.500 12 4.500s-4.800 2.800-4.800 6.800c0 3.200-.4 4.700-1.700 6.200z" /></g><path class="wave" d="M3.500 6.500A8 8 0 0 0 2 10.500" /><path class="wave" d="M20.500 6.500a8 8 0 0 1 1.500 4" /></svg>
			<span v-if="unseen" :key="'b' + unseen" class="badge">{{ unseen > 9 ? '9+' : unseen }}</span>
		</button>
		<Transition name="drop"><div v-if="open" class="panel" :class="{ phone }" role="dialog" aria-label="Notifications"><div class="head" style="margin: 0; padding: 6px 16px"><h2>Notifications</h2><button type="button" class="btn quiet icon" aria-label="Close" @click="close"><Icon name="close" /></button></div>
			<div class="list"><a v-for="(x, i) in notices.slice(0, 20)" :key="x.id" :href="(phone && x.phone) || x.to" :style="{ animationDelay: Math.min(i, 8) * 35 + 'ms' }" @click="close"><Design v-if="x.d" :d="x.d" square style="width: 42px; flex: none; border-radius: 8px" /><span v-else class="mark" :class="{ bad: x.bad }"><Icon :name="x.icon" :size="20" /></span><span class="grow"><b>{{ x.text }}</b><span class="soft">{{ x.note }}</span></span><i v-if="fresh.includes(x.id)" class="new" aria-label="New" /></a><p v-if="!notices.length" class="none">Nothing new. We will tell you here.</p></div></div></Transition>
		<button v-if="open" type="button" class="veil" aria-label="Close notifications" tabindex="-1" @click="close" />
	</div>
</template>

<script setup>
// The bell swings when the page opens with something new, when more arrives, and when it is pressed.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { isSeen, notices, seeAll, unseen } from '../notices'
import Design from './Design.vue'
import Icon from './Icon.vue'
defineProps({ phone: Boolean })
const open = ref(false)
const fresh = ref([])
const n = ref(0)
const btn = ref()
const ring = () => { n.value++ }
let timer, first
onMounted(() => { first = setTimeout(() => { if (unseen.value) ring() }, 500); timer = setInterval(() => { if (unseen.value && !open.value && !document.hidden) ring() }, 15_000) })
onBeforeUnmount(() => { clearTimeout(first); clearInterval(timer) })
watch(unseen, (now, old) => { if (now > old) { if (open.value) { fresh.value.push(...notices.value.filter((x) => !isSeen(x)).map((x) => x.id)); seeAll() } ring() } })
function toggle() { if (open.value) return close(); ring(); fresh.value = notices.value.filter((x) => !isSeen(x)).map((x) => x.id); open.value = true; seeAll() }
function close() { open.value = false; btn.value?.focus({ preventScroll: true }) }
</script>

<style scoped>
.bellbox { position: relative; } .bell { position: relative; z-index: 8; width: 42px; height: 42px; padding: 0; border: 1px solid #E3E4E9; border-radius: 99px; background: #fff; color: #101114; display: flex; align-items: center; justify-content: center; cursor: pointer; } .bell.phone { width: 44px; height: 44px; border: 0; background: rgba(255,255,255,.16); color: #fff; } .bell.phone .badge { border-color: #2152F3; } .panel.phone { color: #0D1533; border: 0; border-radius: 26px; } .panel.phone .btn { color: #0D1533; } .panel.phone .soft { color: #55607E !important; } svg { overflow: visible; } svg * { transform-box: view-box; } .wave { opacity: 0; }
.badge { position: absolute; top: -5px; right: -5px; min-width: 20px; height: 20px; box-sizing: border-box; padding: 0 5px; border: 2px solid #fff; border-radius: 99px; background: #D92D20; color: #fff; font-size: 11px; line-height: 16px; font-weight: 700; text-align: center; animation: pop .5s cubic-bezier(.3, 1.6, .5, 1); }
.rings .cup { transform-origin: 12px 4px; animation: swing 1.1s cubic-bezier(.36, .07, .19, .97); } .rings .clap { transform-origin: 12px 4px; animation: clap 1.1s cubic-bezier(.36, .07, .19, .97); } .rings .wave { animation: wave 1.1s ease-out; }
@keyframes swing { 0%, 100% { transform: none; } 12% { transform: rotate(17deg); } 28% { transform: rotate(-15deg); } 44% { transform: rotate(11deg); } 60% { transform: rotate(-7deg); } 78% { transform: rotate(3deg); } }
/* The clapper follows the bell a moment later, and further. */
@keyframes clap { 0%, 100% { transform: none; } 18% { transform: rotate(22deg); } 34% { transform: rotate(-20deg); } 50% { transform: rotate(14deg); } 66% { transform: rotate(-9deg); } 84% { transform: rotate(4deg); } }
@keyframes wave { 0%, 100% { opacity: 0; } 20%, 50% { opacity: .75; } } @keyframes pop { from { transform: scale(0); } }
.veil { position: fixed; inset: 0; z-index: 6; border: 0; background: transparent; } .panel { position: absolute; right: 0; top: 50px; z-index: 9; width: 380px; max-width: calc(100vw - 24px); box-sizing: border-box; border: 1px solid #E3E4E9; border-radius: 16px; background: #fff; box-shadow: 0 24px 60px -16px rgba(16,17,20,.4); transform-origin: 92% 0; } .panel.phone { position: fixed; left: 12px; right: 12px; width: auto; top: calc(env(safe-area-inset-top) + 68px); }
.list { max-height: min(460px, 62dvh); overflow-y: auto; } .list a { display: flex; align-items: center; gap: 13px; padding: 11px 16px; border-top: 1px solid #E3E4E9; font-size: 14px; line-height: 1.4; animation: come .3s ease-out backwards; } .list a:hover { background: #F6F7FB; } @keyframes come { from { opacity: 0; transform: translateY(6px); } } b { display: block; font-weight: 600; overflow-wrap: anywhere; } .list .soft { display: block; font-size: 13px; } .mark { flex: none; width: 42px; height: 42px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; } .mark.bad { background: #FEECEA; } .new { flex: none; width: 9px; height: 9px; border-radius: 99px; background: #2152F3; }
.drop-enter-active, .drop-leave-active { transition: opacity .16s, transform .2s cubic-bezier(.2, .9, .3, 1); } .drop-enter-from, .drop-leave-to { opacity: 0; transform: scale(.94) translateY(-6px); }
@media (prefers-reduced-motion: reduce) { .rings *, .badge, .list a { animation: none !important; } .drop-enter-active, .drop-leave-active { transition: none; } }
</style>
