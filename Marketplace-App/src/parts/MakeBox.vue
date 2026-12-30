<template>
	<div class="make" :class="{ phone }">
		<section class="card ask">
			<textarea v-model="wish.text" class="field" rows="4" maxlength="2000" aria-label="Describe the template" :placeholder="`For example: ${idea}`" @input="wish.error = ''" @keydown.meta.enter="design" @keydown.ctrl.enter="design" />
			<div class="chips"><button v-for="[t, x] in IDEAS" :key="t" type="button" class="chip" @click="Object.assign(wish, { text: x, type: t, error: '' })">{{ t }}</button></div>
			<div><div class="label">Who is it for?</div><div class="chips"><button v-for="a in [{ id: 0, name: 'Everyone' }, ...lib.audiences]" :key="a.id" type="button" class="chip" :aria-pressed="wish.aud === a.id" @click="wish.aud = a.id">{{ a.name }}</button></div><p v-if="who?.guidance" class="soft note"><Icon name="check" :size="15" bold />Uses your notes for {{ who.name }}</p></div>
			<div><div class="label">Style</div><div class="chips"><button v-for="[v, n] in STYLES" :key="n" type="button" class="chip" :aria-pressed="wish.style === v" @click="wish.style = v">{{ n }}</button></div></div>
			<div class="pair"><div><div class="label">How many</div><Seg v-model="wish.many" label="How many designs" :options="[[1, '1'], [2, '2'], [3, '3'], [4, '4']]" /></div><button type="button" class="switch" role="switch" :aria-checked="wish.pic" @click="wish.pic = !wish.pic">Draw a picture too</button></div>
			<p v-if="wish.error" role="alert" class="bad" style="margin: 0">{{ wish.error }}</p>
			<button v-if="!wish.busy" type="button" class="btn main all" @click="design"><Icon name="wand" :size="19" />{{ wish.made ? 'Design again' : 'Design it' }}</button><button v-else type="button" class="btn all" @click="stop">Stop</button>
		</section>
		<section v-if="wish.busy || wish.made" ref="made" aria-label="Designs" class="out">
			<div class="head"><h2>{{ wish.busy ? 'Designing…' : 'Pick one to finish' }}</h2></div>
			<div v-if="wish.busy" class="grid"><i v-for="n in wish.many" :key="n" class="skl" :style="{ animationDelay: n * 130 + 'ms' }"><Icon name="wand" :size="28" /></i></div>
			<div v-else class="grid"><article v-for="(o, k) in wish.made" :key="o.key" class="opt pop" :style="{ '--k': k * 2 }"><button type="button" :aria-label="`Edit ${o.name}`" @click="open(o)"><Design :d="showKit(o.kit)" :brand="look" :label="o.name" square class="art" :class="{ dim: o.painting }" /><span v-if="o.painting" class="paint" role="status">Drawing a picture…</span></button><b>{{ o.name }}</b><p v-if="o.note" class="soft">{{ o.note }}</p><button type="button" class="btn main all" @click="open(o)">Use this</button></article></div>
		</section>
		<section aria-label="Other ways to start" class="ways">
			<div class="head"><h2>Or start yourself</h2></div>
			<div class="three"><button type="button" class="card" @click="startBlank(wish.aud)"><span class="ic a"><Icon name="plus" :size="22" bold /></span>Blank</button><label class="card"><span class="ic d"><Icon name="image" :size="22" /></span>From a photo<input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Start from a photo" @change="startPhoto($event, wish.aud)"></label><a href="/admin/templates" class="card"><span class="ic b"><Icon name="copy" :size="22" /></span>Copy one</a></div>
		</section>
	</div>
</template>

<script setup>
// A template from a description: the API's AI makes a few, and the one that is picked opens in the editor.
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { showKit } from '../design'
import { calm } from '../gesture'
import { audienceOf, lib, loadLibrary, look } from '../library'
import { IDEAS, STYLES, design, start, startBlank, startPhoto, stop, wish } from '../maker'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Seg from './Seg.vue'
defineProps({ phone: Boolean })
loadLibrary()
const asked = +useRoute().query.aud
if (asked) wish.aud = asked
watch(() => lib.ready, (ready) => { if (ready && wish.aud && !audienceOf(wish.aud)) wish.aud = 0 }, { immediate: true })
const who = computed(() => audienceOf(wish.aud))
const idea = IDEAS[Math.floor(Date.now() / 864e5) % IDEAS.length][1]
const open = (o) => start({ name: o.name, note: o.note.slice(0, 300), type: o.type, aud: o.aud, kit: o.kit, prompt: o.kit.background.src || o.painting ? '' : o.prompt })
const made = ref()
watch(() => wish.busy, (busy) => { if (busy) nextTick(() => made.value?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })) })
</script>

<style scoped>
.make { display: grid; gap: 22px; } .ask { display: grid; gap: 18px; padding: 16px; } textarea { resize: none; font-size: 17px !important; line-height: 1.45 !important; } textarea::placeholder { color: #5A6485; opacity: 1; } .ask .label { font-weight: 600; } .ask .chip { background: #EAF0FF; border: 0; color: #1B2C6B; box-shadow: none; transition: background-color .2s, color .2s, transform .22s; } .ask .chip[aria-pressed="true"] { background: #2152F3; color: #fff; }
.note { display: flex; align-items: center; gap: 6px; margin: 10px 0 0; font-size: 14px; color: #0B6B43; } .pair { display: grid; gap: 8px; } .pair .switch { font-weight: 600; } .out { scroll-margin-top: 76px; } .out .head, .ways .head { margin-top: 0 !important; margin-bottom: 10px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr)); gap: 16px; } .skl { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border-radius: 22px; background: linear-gradient(135deg, #C9D8FF, #E7EEFF); color: #2152F3; animation: skl 1s ease-in-out infinite alternate; } @keyframes skl { to { opacity: .5; transform: scale(.985); } }
.opt { padding: 10px 10px 12px; border-radius: 24px; background: #fff; box-shadow: 0 1px 2px rgba(18,55,196,.06), 0 10px 26px -14px rgba(18,55,196,.28); } .opt > button:first-child { position: relative; display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; } .art { width: 100%; border-radius: 17px; } .dim { opacity: .55; } .paint { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); padding: 8px 14px; border-radius: 99px; background: #fff; color: #1237C4; font-size: 14px; font-weight: 600; white-space: nowrap; } .opt b { display: block; margin: 12px 6px 0; font: 700 18px/1.25 var(--display, inherit); } .opt p { margin: 3px 6px 0; font-size: 14px; line-height: 1.45; } .opt .btn { margin-top: 12px; }
.three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } .three .card { position: relative; min-height: 112px; padding: 10px 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; color: #0D1533; font-size: 14px; font-weight: 600; text-align: center; cursor: pointer; transition: transform .25s cubic-bezier(.3, 1.45, .5, 1); } .three .card:active { transform: scale(.95); } .three input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0; } .three label:has(:focus-visible) { outline: 2px solid #2152F3; outline-offset: 2px; } .ic { width: 46px; height: 46px; display: flex; align-items: center; justify-content: center; border-radius: 17px; } .a { background: #2152F3; color: #fff; } .b { background: #FFE99A; color: #5C4300; } .d { background: #C9F2EA; color: #0A5A4C; }
@media (min-width: 861px) { .pair { grid-template-columns: auto 1fr; align-items: end; gap: 28px; } .pair .switch { max-width: 240px; } } @media (prefers-reduced-motion: reduce) { .skl, .pop { animation: none !important; } .three .card { transition: none; } }
</style>
